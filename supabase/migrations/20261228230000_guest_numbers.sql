-- Numbers about heroes of players without an account, only after they said yes in the game (js/tally.js).
-- No name, no address, no account and no whole save: only what private.numbers() makes of it, with a random number per hero.

-- What the dashboard may know about a hero. The same for heroes with and without an account.
create function private.word(j jsonb) returns text language sql immutable set search_path = '' as
$$ select case when pg_catalog.jsonb_typeof(j) = 'string' and j #>> '{}' ~ '^[A-Za-z_]{1,30}$' then j #>> '{}' end $$;
create function private.ending(j jsonb) returns text language sql immutable set search_path = '' as
$$ select case when pg_catalog.jsonb_typeof(j) = 'string' and j #>> '{}' ~ '^[A-Za-z][A-Za-z'' -]{0,59}$' then j #>> '{}' end $$;
create function private.numbers(s jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select pg_catalog.jsonb_build_object('race', private.word(s->'race'), 'cls', private.word(s->'cls'), 'bg', private.word(s->'bg'), 'place', private.word(s->'place'),
    'level', least(private.amount(s->'level'), 999), 'day', least(private.amount(coalesce(s->'time'->'day', s->'day')), 999999),
    'gold', private.amount(s->'gold'), 'earned', private.amount(s->'earned'), 'played', private.amount(s->'played'), 'times', private.amount(s->'times'),
    'world', coalesce(s->'world' = 'true'::jsonb, false), 'ended', coalesce(pg_catalog.jsonb_typeof(s->'passed'), 'null') = 'object',
    'step', case when s->'flags' ? 'outcome3' then 5 when s->'quests' ? 'q_crown' then 4 when s->'flags' ? 'outcome2' then 3 when s->'quests' ? 'q_hollow' then 2 when s->'world' = 'true'::jsonb or s->'flags' ? 'outcome' then 1 else 0 end,
    'end1', private.ending(coalesce(s->'flags'->'outcome1', s->'flags'->'outcome')), 'end2', private.ending(s->'flags'->'outcome2'), 'end3', private.ending(s->'flags'->'outcome3'),
    'version', case when s->>'version' ~ '^[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}$' then s->>'version' end,
    'stats', (select pg_catalog.jsonb_object_agg(k, private.amount(s->'stats'->k)) from pg_catalog.unnest(array['tests', 'passed', 'fights', 'deaths', 'journeys', 'deals', 'tradeProfit', 'crafted', 'tavernGames']) k))
$$;

create table private.guests (id uuid primary key, made_at timestamptz not null default now(), seen_at timestamptz not null default now(), numbers jsonb not null);
create index guests_seen on private.guests (seen_at desc);
create index guests_made on private.guests (made_at);
alter table private.days add column guests integer not null default 0;   -- players without an account, on that day

-- p_id: a random number the phone made for this hero. p_first: the first time today that this phone sends something.
create function public.tally(p_id uuid, p_hero jsonb, p_first boolean default false) returns void language plpgsql security definer set search_path = '' as $$
declare fresh boolean;
begin
  if p_id is null or p_hero is null or pg_catalog.jsonb_typeof(p_hero) <> 'object' or pg_catalog.octet_length(p_hero::text) > 4000 then raise exception 'bad_numbers'; end if;
  update private.guests set numbers = private.numbers(p_hero), seen_at = now() where id = p_id; fresh := not found;
  if fresh then   -- anyone can call this: a flood stops at a number no real day will reach
    if (select count(*) from private.guests where made_at > now() - interval '1 day') >= 5000 then raise exception 'too_many'; end if;
    insert into private.guests (id, numbers) values (p_id, private.numbers(p_hero)) on conflict (id) do nothing;
  end if;
  if fresh or p_first is true then
    perform private.count_day(0, 0, fresh::integer);
    if p_first is true then update private.days set guests = guests + 1 where day = private.today(); end if;
  end if;
end $$;
-- The player said no after all, or signed in (then the hero counts with the account). Only the phone knows the number.
create function public.tally_forget(p_id uuid) returns void language sql security definer set search_path = '' as $$ delete from private.guests where id = p_id $$;

create or replace function public.dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from private.admins where user_id = me) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return pg_catalog.jsonb_build_object(
    'at', now(), 'today', private.today(),
    'accounts', (select pg_catalog.jsonb_build_object('all', count(*), 'week', count(*) filter (where p.created_at > now() - interval '7 days'),
        'active1', count(*) filter (where l.last > now() - interval '1 day'), 'active7', count(*) filter (where l.last > now() - interval '7 days'), 'active30', count(*) filter (where l.last > now() - interval '30 days'),
        'of1', count(*) filter (where p.created_at < now() - interval '1 day'), 'back1', count(*) filter (where p.created_at < now() - interval '1 day' and l.last >= p.created_at + interval '1 day'),
        'of7', count(*) filter (where p.created_at < now() - interval '7 days'), 'back7', count(*) filter (where p.created_at < now() - interval '7 days' and l.last >= p.created_at + interval '7 days'))
      from public.profiles p left join lateral (select max(h.saved_at) as last from public.heroes h where h.user_id = p.user_id) l on true),
    'days', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('day', d.day, 'players', d.players, 'guests', d.guests, 'accounts', d.accounts, 'heroes', d.heroes) order by d.day), '[]') from private.days d where d.day > private.today() - 30),
    'count', (select count(*) from public.heroes where save is not null), 'deleted', (select count(*) from public.heroes where save is null), 'guests', (select count(*) from private.guests),
    'heroes', (select coalesce(pg_catalog.jsonb_agg(x.h order by x.last desc), '[]') from (
      (select private.numbers(h.save) || pg_catalog.jsonb_build_object('guest', false, 'mine', h.user_id = me, 'made', h.created_at, 'last', h.saved_at) as h, h.saved_at as last from public.heroes h where h.save is not null order by h.saved_at desc limit 5000)
      union all
      (select g.numbers || pg_catalog.jsonb_build_object('guest', true, 'mine', false, 'made', g.made_at, 'last', g.seen_at), g.seen_at from private.guests g order by g.seen_at desc limit 5000)) x));
end $$;

revoke all on private.guests from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.tally(uuid, jsonb, boolean), public.tally_forget(uuid) from public, anon, authenticated;
grant execute on function public.tally(uuid, jsonb, boolean), public.tally_forget(uuid) to anon, authenticated;
