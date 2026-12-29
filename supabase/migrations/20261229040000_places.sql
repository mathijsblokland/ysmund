-- How many heroes an account can play: three, and extra_places on top (given by hand now, bought later). Counted for the
-- whole account, wherever the heroes are. A hero whose story ended does not count. What does not fit is never refused or
-- lost: that hero rests, online, until a place is free (js/sync.js).
alter table public.profiles add column extra_places integer not null default 0 check (extra_places between 0 and 17);
alter table public.heroes add column resting boolean not null default false;

create function private.places(p_user uuid) returns integer language sql stable security definer set search_path = '' as
$$ select 3 + coalesce((select extra_places from public.profiles where user_id = p_user), 0) $$;
create function private.playing(p_user uuid, p_but uuid) returns integer language sql stable security definer set search_path = '' as
$$ select count(*)::integer from public.heroes where user_id = p_user and id is distinct from p_but and save is not null and not passed and not resting $$;
-- Decides when a hero arrives, or lives again. A hero that has a place keeps it.
create function private.place_hero() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.save is null or new.passed then new.resting := false;
  elsif tg_op = 'INSERT' or old.save is null or old.passed then new.resting := private.playing(new.user_id, new.id) >= private.places(new.user_id); end if;
  return new;
end $$;
create trigger place_hero before insert or update on public.heroes for each row execute function private.place_hero();

-- Gives free places to resting heroes, the one played last first. Answers how many places there are and who still rests.
create function public.my_places() returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := private.player(); p integer := private.places(me);
begin
  update public.heroes set resting = false where user_id = me and id in
    (select id from public.heroes where user_id = me and resting order by saved_at desc, id limit greatest(p - private.playing(me, null), 0));
  return pg_catalog.jsonb_build_object('places', p, 'resting', (select coalesce(pg_catalog.jsonb_agg(id), '[]') from public.heroes where user_id = me and resting));
end $$;

-- Waking a hero is not playing: only a save counts for the players of a day.
drop trigger count_save on public.heroes;
create trigger count_save before insert or update of saved_at on public.heroes for each row execute function private.count_save();

create or replace function public.dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from private.admins where user_id = me) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return pg_catalog.jsonb_build_object(
    'schema', 7, 'at', now(), 'today', private.today(),
    'accounts', (select pg_catalog.jsonb_build_object('all', count(*), 'week', count(*) filter (where p.created_at > now() - interval '7 days'),
        'active1', count(*) filter (where l.last > now() - interval '1 day'), 'active7', count(*) filter (where l.last > now() - interval '7 days'), 'active30', count(*) filter (where l.last > now() - interval '30 days'),
        'of1', count(*) filter (where p.created_at < now() - interval '1 day'), 'back1', count(*) filter (where p.created_at < now() - interval '1 day' and l.last >= p.created_at + interval '1 day'),
        'of7', count(*) filter (where p.created_at < now() - interval '7 days'), 'back7', count(*) filter (where p.created_at < now() - interval '7 days' and l.last >= p.created_at + interval '7 days'))
      from public.profiles p left join lateral (select max(h.saved_at) as last from public.heroes h where h.user_id = p.user_id) l on true),
    'days', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('day', d.day, 'players', d.players, 'guests', d.guests, 'accounts', d.accounts, 'heroes', d.heroes) order by d.day), '[]') from private.days d where d.day > private.today() - 30),
    'count', (select count(*) from public.heroes where save is not null), 'guests', (select count(*) from private.guests), 'left', (select count(*) from private.leftovers),
    -- A name may be someone's own: it shows only when five different players chose it, and never next to other numbers.
    'names', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('name', n.name, 'players', n.players) order by n.players desc, n.name), '[]') from (
      select mode() within group (order by pg_catalog.btrim(h.name)) as name, count(distinct h.user_id) as players from public.heroes h where h.save is not null
      group by pg_catalog.lower(pg_catalog.btrim(h.name)) having count(distinct h.user_id) >= 5 order by 2 desc, 1 limit 20) n),
    'heroes', (select coalesce(pg_catalog.jsonb_agg(x.h order by x.last desc), '[]') from (
      (select private.numbers(h.save) || pg_catalog.jsonb_build_object('guest', false, 'mine', h.user_id = me, 'made', h.created_at, 'last', h.saved_at) as h, h.saved_at as last from public.heroes h where h.save is not null order by h.saved_at desc limit 5000)
      union all
      (select g.numbers || pg_catalog.jsonb_build_object('guest', true, 'mine', false, 'made', g.made_at, 'last', g.seen_at), g.seen_at from private.guests g order by g.seen_at desc limit 5000)
      union all
      (select l.numbers || pg_catalog.jsonb_build_object('guest', l.guest, 'mine', false, 'gone', l.why, 'made', l.made_week, 'last', l.seen_week), l.seen_week::timestamptz from private.leftovers l order by l.seen_week desc limit 5000)) x));
end $$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.my_places() from public, anon, authenticated;
grant execute on function public.my_places() to authenticated;
