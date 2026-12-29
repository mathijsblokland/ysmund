-- A hero without an account that the player deletes also tells how far it came. And the dashboard can now see that the
-- database is behind the game: 'schema' goes up with every change it needs (dashboard/dashboard.js: SCHEMA).
alter table private.leftovers add column guest boolean not null default false;
update private.leftovers set guest = true where why = 'off';
create function private.leave_guest(p_id uuid, p_why text) returns void language plpgsql security definer set search_path = '' as $$
declare g private.guests;
begin
  delete from private.guests where id = p_id returning * into g; if not found then return; end if;
  insert into private.leftovers (why, guest, made_week, seen_week, numbers) values (p_why, true, pg_catalog.date_trunc('week', g.made_at at time zone 'Europe/Amsterdam')::date,
    pg_catalog.date_trunc('week', g.seen_at at time zone 'Europe/Amsterdam')::date, private.coarse(g.numbers));
end $$;
create or replace function public.tally_off(p_id uuid) returns void language sql security definer set search_path = '' as $$ select private.leave_guest(p_id, 'off') $$;
create function public.tally_left(p_id uuid) returns void language sql security definer set search_path = '' as $$ select private.leave_guest(p_id, 'hero') $$;

-- Heroes that the makers delete while testing say nothing about players.
create or replace function private.keep_numbers() returns trigger language plpgsql security definer set search_path = '' as $$
declare maker boolean := exists (select 1 from private.admins where user_id = old.user_id);
begin
  if tg_op = 'DELETE' then if old.save is not null and not maker then perform private.leave('account', old.created_at, old.saved_at, private.numbers(old.save)); end if; return old; end if;
  if old.save is not null and new.save is null and not maker then perform private.leave('hero', old.created_at, old.saved_at, private.numbers(old.save)); end if;
  return new;
end $$;

create or replace function public.dashboard() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from private.admins where user_id = me) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return pg_catalog.jsonb_build_object(
    'schema', 6, 'at', now(), 'today', private.today(),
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
revoke all on function public.tally_left(uuid) from public, anon, authenticated;
grant execute on function public.tally_left(uuid) to anon, authenticated;
