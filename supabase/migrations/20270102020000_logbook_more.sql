-- More in the logbook (2 January): which version players have, where in the story heroes stop, which fights they lose,
-- which tests they fail, what they make, and where trading pays. Everything comes from the save, as before, and only
-- as game words and numbers: a key that is not a plain game word is left out, and at most 80 keys per list.
create function private.key(j jsonb) returns text language sql immutable set search_path = '' as
$$ select case when pg_catalog.jsonb_typeof(j) = 'string' and j #>> '{}' ~ '^[A-Za-z0-9_]{1,40}$' then j #>> '{}' end $$;
create function private.counts(j jsonb) returns jsonb language sql immutable set search_path = '' as
$$ select case when pg_catalog.jsonb_typeof(j) = 'object' then coalesce((select pg_catalog.jsonb_object_agg(e.key, private.amount(e.value))
  from (select key, value from pg_catalog.jsonb_each(j) where key ~ '^[A-Za-z0-9_]{1,40}$' and pg_catalog.jsonb_typeof(value) = 'number' order by key limit 80) e), '{}'::jsonb) else '{}'::jsonb end $$;

create or replace function private.numbers(s jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select pg_catalog.jsonb_build_object('race', private.word(s->'race'), 'cls', private.word(s->'cls'), 'bg', private.word(s->'bg'), 'place', private.word(s->'place'),
    'level', least(private.amount(s->'level'), 999), 'day', least(private.amount(coalesce(s->'time'->'day', s->'day')), 999999),
    'gold', private.amount(s->'gold'), 'earned', private.amount(s->'earned'), 'played', private.amount(s->'played'), 'times', private.amount(s->'times'),
    'world', coalesce(s->'world' = 'true'::jsonb, false), 'ended', coalesce(pg_catalog.jsonb_typeof(s->'passed'), 'null') = 'object',
    'step', case when s->'flags' ? 'outcome3' then 5 when s->'quests' ? 'q_crown' then 4 when s->'flags' ? 'outcome2' then 3 when s->'quests' ? 'q_hollow' then 2 when s->'world' = 'true'::jsonb or s->'flags' ? 'outcome' then 1 else 0 end,
    'end1', private.ending(coalesce(s->'flags'->'outcome1', s->'flags'->'outcome')), 'end2', private.ending(s->'flags'->'outcome2'), 'end3', private.ending(s->'flags'->'outcome3'),
    'version', case when s->>'version' ~ '^[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}$' then s->>'version' end,
    'stats', (select pg_catalog.jsonb_object_agg(k, private.amount(s->'stats'->k)) from pg_catalog.unnest(array['tests', 'passed', 'fights', 'deaths', 'journeys', 'deals', 'tradeProfit', 'crafted', 'tavernGames']) k),
    -- Where the hero is in the story, and counts per kind (2 January): only game words as keys, only numbers as values.
    'scene', private.key(s->'scene'),
    'testsBy', private.counts(s->'stats'->'testsBy'), 'passedBy', private.counts(s->'stats'->'passedBy'), 'lostTo', private.counts(s->'stats'->'lostTo'),
    'crafts', private.counts(s->'made'), 'profitBy', private.counts(s->'stats'->'profitBy'), 'soldAt', private.counts(s->'stats'->'soldAt'))
$$;

-- A deleted hero keeps only its rounded totals: none of the lists above.
create or replace function private.coarse(n jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select (n - array['scene', 'testsBy', 'passedBy', 'lostTo', 'crafts', 'profitBy', 'soldAt']) || pg_catalog.jsonb_build_object('gold', pg_catalog.round(private.amount(n->'gold'), -1), 'earned', pg_catalog.round(private.amount(n->'earned'), -1),
    'played', private.amount(n->'played') / 600000 * 600000, 'day', private.amount(n->'day') / 5 * 5,
    'stats', coalesce(n->'stats', '{}'::jsonb) || pg_catalog.jsonb_build_object('tradeProfit', pg_catalog.round(private.amount(n->'stats'->'tradeProfit'), -1)))
$$;

create or replace function public.dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from private.admins where user_id = me) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return pg_catalog.jsonb_build_object(
    'schema', 9, 'at', now(), 'today', private.today(),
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
      (select private.numbers(h.save) || pg_catalog.jsonb_build_object('guest', false, 'mine', h.user_id = me, 'made', h.created_at, 'last', h.saved_at, 'code', pg_catalog.left(h.id::text, 8)) as h, h.saved_at as last from public.heroes h where h.save is not null order by h.saved_at desc limit 5000)
      union all
      (select g.numbers || pg_catalog.jsonb_build_object('guest', true, 'mine', false, 'made', g.made_at, 'last', g.seen_at, 'code', pg_catalog.left(g.id::text, 8)), g.seen_at from private.guests g order by g.seen_at desc limit 5000)
      union all
      (select l.numbers || pg_catalog.jsonb_build_object('guest', l.guest, 'mine', false, 'gone', l.why, 'made', l.made_week, 'last', l.seen_week), l.seen_week::timestamptz from private.leftovers l order by l.seen_week desc limit 5000)) x));
end $$;

revoke all on all functions in schema private from public, anon, authenticated;
