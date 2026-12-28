-- Numbers for the makers of the game (dashboard/). Never an email address, the name of a hero or a number that leads to a player.

-- Who may see the dashboard. Added by hand in the SQL editor (supabase/README.md).
create table private.admins (user_id uuid primary key references auth.users (id) on delete cascade);

-- Counted per day, without who it was. A deleted account stays in these totals.
create table private.days (day date primary key, players integer not null default 0, accounts integer not null default 0, heroes integer not null default 0);
create function private.today() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Europe/Amsterdam')::date $$;
create function private.count_day(p integer, a integer, h integer) returns void language sql security definer set search_path = '' as $$
  insert into private.days as d (day, players, accounts, heroes) values (private.today(), p, a, h)
  on conflict (day) do update set players = d.players + excluded.players, accounts = d.accounts + excluded.accounts, heroes = d.heroes + excluded.heroes;
$$;
create function private.count_account() returns trigger language plpgsql security definer set search_path = '' as $$ begin perform private.count_day(0, 1, 0); return new; end $$;
create trigger count_account after insert on public.profiles for each row execute function private.count_account();
-- The first save of a player on a day counts the player once.
create function private.count_save() returns trigger language plpgsql security definer set search_path = '' as $$
declare first boolean;
begin
  if new.save is null then return new; end if;
  select not exists (select 1 from public.heroes h where h.user_id = new.user_id and (h.saved_at at time zone 'Europe/Amsterdam')::date = private.today()) into first;
  if first or tg_op = 'INSERT' then perform private.count_day(first::integer, 0, (tg_op = 'INSERT')::integer); end if;
  return new;
end $$;
create trigger count_save before insert or update on public.heroes for each row execute function private.count_save();

-- A number from a save, whatever a player put there.
create function private.amount(j jsonb) returns bigint language sql immutable set search_path = '' as
$$ select case when pg_catalog.jsonb_typeof(j) = 'number' then least(greatest(j::text::numeric, 0), 1000000000000)::bigint else 0 end $$;

create function public.dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from private.admins where user_id = me) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return pg_catalog.jsonb_build_object(
    'at', now(),
    'accounts', (select pg_catalog.jsonb_build_object('all', count(*), 'week', count(*) filter (where p.created_at > now() - interval '7 days'),
        'active1', count(*) filter (where l.last > now() - interval '1 day'), 'active7', count(*) filter (where l.last > now() - interval '7 days'), 'active30', count(*) filter (where l.last > now() - interval '30 days'),
        'of1', count(*) filter (where p.created_at < now() - interval '1 day'), 'back1', count(*) filter (where p.created_at < now() - interval '1 day' and l.last >= p.created_at + interval '1 day'),
        'of7', count(*) filter (where p.created_at < now() - interval '7 days'), 'back7', count(*) filter (where p.created_at < now() - interval '7 days' and l.last >= p.created_at + interval '7 days'))
      from public.profiles p left join lateral (select max(h.saved_at) as last from public.heroes h where h.user_id = p.user_id) l on true),
    'days', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('day', d.day, 'players', d.players, 'accounts', d.accounts, 'heroes', d.heroes) order by d.day), '[]') from private.days d where d.day > private.today() - 30),
    'today', private.today(),
    'count', (select count(*) from public.heroes where save is not null), 'deleted', (select count(*) from public.heroes where save is null),
    'heroes', (select coalesce(pg_catalog.jsonb_agg(x.h), '[]') from (
      select pg_catalog.jsonb_build_object('mine', h.user_id = me, 'made', h.created_at, 'last', h.saved_at, 'race', h.race, 'cls', h.cls, 'level', h.level, 'day', h.day, 'version', h.game_version,
        'gold', private.amount(h.save->'gold'), 'earned', private.amount(h.save->'earned'), 'played', private.amount(h.save->'played'), 'times', private.amount(h.save->'times'),
        'bg', pg_catalog.left(h.save->>'bg', 40), 'world', h.save->'world' = 'true'::jsonb, 'place', pg_catalog.left(h.save->>'place', 40), 'ended', h.passed,
        'step', case when h.save->'flags' ? 'outcome3' then 5 when h.save->'quests' ? 'q_crown' then 4 when h.save->'flags' ? 'outcome2' then 3 when h.save->'quests' ? 'q_hollow' then 2 when h.save->'world' = 'true'::jsonb or h.save->'flags' ? 'outcome' then 1 else 0 end,
        'end1', pg_catalog.left(coalesce(h.save->'flags'->>'outcome1', h.save->'flags'->>'outcome'), 60), 'end2', pg_catalog.left(h.save->'flags'->>'outcome2', 60), 'end3', pg_catalog.left(h.save->'flags'->>'outcome3', 60),
        'stats', (select pg_catalog.jsonb_object_agg(k, private.amount(h.save->'stats'->k)) from pg_catalog.unnest(array['tests', 'passed', 'fights', 'deaths', 'journeys', 'deals', 'tradeProfit', 'crafted', 'tavernGames']) k)) as h
      from public.heroes h where h.save is not null order by h.saved_at desc limit 5000) x));
end $$;

revoke all on private.admins, private.days from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.dashboard() from public, anon, authenticated;
grant execute on function public.dashboard() to authenticated;
