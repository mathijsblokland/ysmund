-- Numbers that stay without the player, a code to find one hero when a player asks for help, and popular names.

-- What is left of a hero after the player deleted it, deleted the account or switched the counting off (js/tally.js).
-- No number that leads to a phone or an account, no name, rounded amounts and only the week.
create table private.leftovers (id uuid primary key default gen_random_uuid(), why text not null check (why in ('off', 'hero', 'account')), made_week date not null, seen_week date not null, numbers jsonb not null);
create function private.coarse(n jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select n || pg_catalog.jsonb_build_object('gold', pg_catalog.round(private.amount(n->'gold'), -1), 'earned', pg_catalog.round(private.amount(n->'earned'), -1),
    'played', private.amount(n->'played') / 600000 * 600000, 'day', private.amount(n->'day') / 5 * 5,
    'stats', coalesce(n->'stats', '{}'::jsonb) || pg_catalog.jsonb_build_object('tradeProfit', pg_catalog.round(private.amount(n->'stats'->'tradeProfit'), -1)))
$$;
create function private.leave(why text, made timestamptz, seen timestamptz, n jsonb) returns void language sql security definer set search_path = '' as $$
  insert into private.leftovers (why, made_week, seen_week, numbers) values (why, pg_catalog.date_trunc('week', made at time zone 'Europe/Amsterdam')::date, pg_catalog.date_trunc('week', seen at time zone 'Europe/Amsterdam')::date, private.coarse(n));
$$;
create function private.keep_numbers() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then if old.save is not null then perform private.leave('account', old.created_at, old.saved_at, private.numbers(old.save)); end if; return old; end if;
  if old.save is not null and new.save is null then perform private.leave('hero', old.created_at, old.saved_at, private.numbers(old.save)); end if;
  return new;
end $$;
create trigger keep_numbers before update or delete on public.heroes for each row execute function private.keep_numbers();

-- The player switched the counting off: cut loose from the phone. (tally_forget still takes everything away: for a hero
-- that goes on counting with an account, and for games from before this.)
create function public.tally_off(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare g private.guests;
begin
  delete from private.guests where id = p_id returning * into g;
  if found then perform private.leave('off', g.made_at, g.seen_at, g.numbers); end if;
end $$;

-- The code in the menu of the game is the start of the number of a hero (engine.js: heroCode). Only for admins, and only one hero at a time.
create index heroes_id on public.heroes (id);
create function public.find_hero(p_code text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); c text := pg_catalog.lower(pg_catalog.regexp_replace(coalesce(p_code, ''), '[^0-9A-Fa-f]', '', 'g')); a uuid; b uuid;
begin
  if me is null or not exists (select 1 from private.admins where user_id = me) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if pg_catalog.length(c) <> 8 then raise exception 'bad_code'; end if;
  a := (c || '-0000-0000-0000-000000000000')::uuid; b := (c || '-ffff-ffff-ffff-ffffffffffff')::uuid;
  return (select coalesce(pg_catalog.jsonb_agg(x.h), '[]') from (
    select private.numbers(h.save) || pg_catalog.jsonb_build_object('guest', false, 'name', h.name, 'made', h.created_at, 'last', h.saved_at, 'save', h.save) as h from public.heroes h where h.id between a and b and h.save is not null
    union all
    select g.numbers || pg_catalog.jsonb_build_object('guest', true, 'made', g.made_at, 'last', g.seen_at) from private.guests g where g.id between a and b) x);
end $$;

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
      (select l.numbers || pg_catalog.jsonb_build_object('guest', l.why = 'off', 'mine', false, 'gone', l.why, 'made', l.made_week, 'last', l.seen_week), l.seen_week::timestamptz from private.leftovers l order by l.seen_week desc limit 5000)) x));
end $$;

revoke all on private.leftovers from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.tally_off(uuid), public.find_hero(text) from public, anon, authenticated;
grant execute on function public.tally_off(uuid) to anon, authenticated;
grant execute on function public.find_hero(text) to authenticated;
