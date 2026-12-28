-- Accounts and an online copy of every hero. The phone always saves first; this is the copy.
-- Players read their own rows. They never write to a table: that goes through the functions below, which check everything.

-- Nothing is open unless this file says so.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;

-- ---------- tables ----------
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  over16_at timestamptz not null,          -- when the player said to be 16 or older
  privacy_version text not null,           -- which privacy statement they agreed to, and when
  privacy_at timestamptz not null
);

create table public.heroes (
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  id uuid not null,                        -- hero.uid, made on the phone
  rev integer not null default 1,          -- goes up with every save; shows that another phone played on
  name text not null, race text not null, cls text not null,
  level integer not null, day integer not null, chapter integer not null,
  passed boolean not null default false,   -- the story of this hero has ended
  game_version text not null, save_v integer not null,
  save jsonb,                              -- the whole hero; null once deleted
  created_at timestamptz not null default now(),
  saved_at timestamptz not null default now(),
  deleted_at timestamptz,                  -- stays, so another phone does not bring the hero back
  primary key (user_id, id)                -- per player: the file of a hero may be shared with a friend
);

create table public.hero_backups (
  id bigint generated always as identity primary key,
  user_id uuid not null, hero_id uuid not null,
  reason text not null check (reason in ('daily', 'choice')),   -- once a day, or the save a player did not choose
  rev integer, level integer not null, day integer not null, game_version text not null,
  save jsonb not null,
  created_at timestamptz not null default now(),
  foreign key (user_id, hero_id) references public.heroes (user_id, id) on delete cascade
);
create index hero_backups_hero on public.hero_backups (user_id, hero_id, reason, id desc);

-- ---------- who sees what ----------
alter table public.profiles enable row level security;
alter table public.heroes enable row level security;
alter table public.hero_backups enable row level security;
revoke all on public.profiles, public.heroes, public.hero_backups from public, anon, authenticated;
grant select on public.profiles, public.heroes, public.hero_backups to authenticated;
create policy "own profile" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "own heroes" on public.heroes for select to authenticated using ((select auth.uid()) = user_id);
create policy "own backups" on public.hero_backups for select to authenticated using ((select auth.uid()) = user_id);

-- ---------- helpers, not reachable for players ----------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- The player who is calling, with an account that is complete. One call at a time per player.
create function private.player() returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not_signed_in' using errcode = '28000'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(me::text, 0));
  if not exists (select 1 from public.profiles where user_id = me) then raise exception 'no_account' using errcode = '28000'; end if;
  return me;
end $$;

-- Is this a hero of the game? The phone checks the rest again when it reads one (js/savefile.js).
create function private.check_save(p_id uuid, s jsonb) returns void language plpgsql set search_path = '' as $$
begin
  if p_id is null or s is null or pg_catalog.jsonb_typeof(s) <> 'object' then raise exception 'bad_save'; end if;
  if pg_catalog.octet_length(s::text) > 200000 then raise exception 'too_big'; end if;
  if s->>'uid' is distinct from p_id::text
    or coalesce(pg_catalog.jsonb_typeof(s->'name'), '') <> 'string' or pg_catalog.length(s->>'name') not between 1 and 40
    or coalesce(pg_catalog.jsonb_typeof(s->'race'), '') <> 'string' or pg_catalog.length(s->>'race') > 40
    or coalesce(pg_catalog.jsonb_typeof(s->'cls'), '') <> 'string' or pg_catalog.length(s->>'cls') > 40
    or coalesce(s->>'level', '') !~ '^[0-9]{1,3}$' or coalesce(s->>'v', '') !~ '^[0-9]{1,3}$'
    or coalesce(s->>'version', '') !~ '^[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}$' then raise exception 'bad_save'; end if;
end $$;

-- The day and the chapter for the list of heroes; a save that has none counts as the first.
create function private.num(t text) returns integer language sql immutable set search_path = '' as
$$ select case when t ~ '^[0-9]{1,6}$' then t::integer else 1 end $$;
create function private.day(s jsonb) returns integer language sql immutable set search_path = '' as
$$ select private.num(coalesce(s->'time'->>'day', s->>'day')) $$;

create function private.keep(h public.heroes, why text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if h.save is null then return; end if;
  insert into public.hero_backups (user_id, hero_id, reason, rev, level, day, game_version, save)
    values (h.user_id, h.id, why, h.rev, h.level, h.day, h.game_version, h.save);
  delete from public.hero_backups b where b.user_id = h.user_id and b.hero_id = h.id and b.reason = why and b.id not in
    (select x.id from public.hero_backups x where x.user_id = h.user_id and x.hero_id = h.id and x.reason = why order by x.id desc limit 5);
end $$;

-- ---------- what the game can do ----------
-- After signing in for the first time.
create function public.start_account(p_over16 boolean, p_privacy text) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not_signed_in' using errcode = '28000'; end if;
  if p_over16 is not true then raise exception 'too_young'; end if;
  if coalesce(p_privacy, '') !~ '^[0-9A-Za-z.-]{1,20}$' then raise exception 'no_privacy_version'; end if;
  insert into public.profiles (user_id, over16_at, privacy_version, privacy_at) values (me, now(), p_privacy, now())
    on conflict (user_id) do update set privacy_version = excluded.privacy_version, privacy_at = excluded.privacy_at;
end $$;

-- Saves a hero. p_rev is the number of the online copy that this phone knows (0: none yet). Answers with a status:
--   saved     done; rev is the new number
--   conflict  another phone played on (or deleted the hero): the player chooses. The online copy comes along
--   update    the online copy was made by a newer version of the game: update first
-- p_chosen: the player chose this save over the online copy, which is then kept as a backup.
create function public.save_hero(p_id uuid, p_rev integer, p_save jsonb, p_chosen boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := private.player(); h public.heroes; s jsonb; n integer;
begin
  perform private.check_save(p_id, p_save);
  s := p_save - 'slot' - 'sessionStart';
  select * into h from public.heroes where user_id = me and id = p_id for update;
  if not found then
    select count(*) into n from public.heroes where user_id = me and deleted_at is null; if n >= 40 then raise exception 'too_many_heroes'; end if;
    select count(*) into n from public.heroes where user_id = me; if n >= 400 then raise exception 'too_many_heroes'; end if;
    insert into public.heroes (user_id, id, name, race, cls, level, day, chapter, passed, game_version, save_v, save)
      values (me, p_id, s->>'name', s->>'race', s->>'cls', (s->>'level')::integer, private.day(s), private.num(s->>'chapter'),
        coalesce(pg_catalog.jsonb_typeof(s->'passed'), 'null') = 'object', s->>'version', (s->>'v')::integer, s);
    return pg_catalog.jsonb_build_object('status', 'saved', 'rev', 1);
  end if;
  if h.rev is distinct from p_rev or (h.deleted_at is not null and p_chosen is not true) then
    return pg_catalog.jsonb_build_object('status', 'conflict', 'rev', h.rev, 'deleted', h.deleted_at is not null, 'saved_at', h.saved_at, 'hero', h.save);
  end if;
  if h.save is not null and (h.save_v > (s->>'v')::integer
    or pg_catalog.string_to_array(h.game_version, '.')::integer[] > pg_catalog.string_to_array(s->>'version', '.')::integer[]) then
    return pg_catalog.jsonb_build_object('status', 'update', 'rev', h.rev, 'version', h.game_version);
  end if;
  if h.deleted_at is not null then
    select count(*) into n from public.heroes where user_id = me and deleted_at is null; if n >= 40 then raise exception 'too_many_heroes'; end if;
  end if;
  if p_chosen is true then perform private.keep(h, 'choice');
  elsif not exists (select 1 from public.hero_backups b where b.user_id = me and b.hero_id = p_id and b.reason = 'daily' and b.created_at > now() - interval '20 hours') then perform private.keep(h, 'daily'); end if;
  update public.heroes set rev = h.rev + 1, name = s->>'name', race = s->>'race', cls = s->>'cls', level = (s->>'level')::integer, day = private.day(s),
    chapter = private.num(s->>'chapter'), passed = coalesce(pg_catalog.jsonb_typeof(s->'passed'), 'null') = 'object', game_version = s->>'version',
    save_v = (s->>'v')::integer, save = s, saved_at = now(), deleted_at = null where user_id = me and id = p_id;
  return pg_catalog.jsonb_build_object('status', 'saved', 'rev', h.rev + 1);
end $$;

-- The player chose the online copy: the save of this phone is kept as a backup.
create function public.keep_other(p_id uuid, p_save jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := private.player(); h public.heroes;
begin
  perform private.check_save(p_id, p_save);
  select * into h from public.heroes where user_id = me and id = p_id and deleted_at is null for update; if not found then raise exception 'no_hero'; end if;
  h.save := p_save - 'slot' - 'sessionStart'; h.rev := null; h.level := (p_save->>'level')::integer; h.day := private.day(p_save); h.game_version := p_save->>'version';
  perform private.keep(h, 'choice');
end $$;

-- Deletes one hero with its backups. Only the number stays. Did another phone play on? Then the player decides again.
create function public.delete_hero(p_id uuid, p_rev integer) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := private.player(); h public.heroes;
begin
  select * into h from public.heroes where user_id = me and id = p_id for update;
  if not found or h.deleted_at is not null then return pg_catalog.jsonb_build_object('status', 'deleted', 'rev', coalesce(h.rev, 0)); end if;
  if h.rev is distinct from p_rev then
    return pg_catalog.jsonb_build_object('status', 'conflict', 'rev', h.rev, 'deleted', false, 'saved_at', h.saved_at, 'hero', h.save);
  end if;
  delete from public.hero_backups where user_id = me and hero_id = p_id;
  update public.heroes set rev = h.rev + 1, name = '', race = '', cls = '', level = 0, day = 0, chapter = 0, save = null, deleted_at = now() where user_id = me and id = p_id;
  return pg_catalog.jsonb_build_object('status', 'deleted', 'rev', h.rev + 1);
end $$;

-- Deletes the account and everything that belongs to it, also without a finished profile.
create function public.delete_account() returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not_signed_in' using errcode = '28000'; end if;
  delete from auth.users where id = me;
end $$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.start_account(boolean, text), public.save_hero(uuid, integer, jsonb, boolean), public.keep_other(uuid, jsonb),
  public.delete_hero(uuid, integer), public.delete_account() from public, anon, authenticated;
grant execute on function public.start_account(boolean, text), public.save_hero(uuid, integer, jsonb, boolean), public.keep_other(uuid, jsonb),
  public.delete_hero(uuid, integer), public.delete_account() to authenticated;
