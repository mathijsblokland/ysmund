-- The top of the logbook without the makers' own accounts and heroes (2 January): 'others' and 'countOthers'.
create or replace function public.dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from private.admins where user_id = me) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return pg_catalog.jsonb_build_object(
    'schema', 10, 'at', now(), 'today', private.today(),
    'accounts', (select pg_catalog.jsonb_build_object('all', count(*), 'week', count(*) filter (where p.created_at > now() - interval '7 days'),
        'active1', count(*) filter (where l.last > now() - interval '1 day'), 'active7', count(*) filter (where l.last > now() - interval '7 days'), 'active30', count(*) filter (where l.last > now() - interval '30 days'),
        'of1', count(*) filter (where p.created_at < now() - interval '1 day'), 'back1', count(*) filter (where p.created_at < now() - interval '1 day' and l.last >= p.created_at + interval '1 day'),
        'of7', count(*) filter (where p.created_at < now() - interval '7 days'), 'back7', count(*) filter (where p.created_at < now() - interval '7 days' and l.last >= p.created_at + interval '7 days'))
      from public.profiles p left join lateral (select max(h.saved_at) as last from public.heroes h where h.user_id = p.user_id) l on true),
    -- The same, without the makers (private.admins), so their own play does not colour the numbers.
    'others', (select pg_catalog.jsonb_build_object('all', count(*), 'week', count(*) filter (where p.created_at > now() - interval '7 days'),
        'active1', count(*) filter (where l.last > now() - interval '1 day'), 'active7', count(*) filter (where l.last > now() - interval '7 days'), 'active30', count(*) filter (where l.last > now() - interval '30 days'),
        'of1', count(*) filter (where p.created_at < now() - interval '1 day'), 'back1', count(*) filter (where p.created_at < now() - interval '1 day' and l.last >= p.created_at + interval '1 day'),
        'of7', count(*) filter (where p.created_at < now() - interval '7 days'), 'back7', count(*) filter (where p.created_at < now() - interval '7 days' and l.last >= p.created_at + interval '7 days'))
      from public.profiles p left join lateral (select max(h.saved_at) as last from public.heroes h where h.user_id = p.user_id) l on true where p.user_id not in (select user_id from private.admins)),
    'days', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('day', d.day, 'players', d.players, 'guests', d.guests, 'accounts', d.accounts, 'heroes', d.heroes) order by d.day), '[]') from private.days d where d.day > private.today() - 30),
    'count', (select count(*) from public.heroes where save is not null), 'countOthers', (select count(*) from public.heroes where save is not null and user_id not in (select user_id from private.admins)), 'guests', (select count(*) from private.guests), 'left', (select count(*) from private.leftovers),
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
