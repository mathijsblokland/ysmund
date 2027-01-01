-- What goes wrong in the game (js/faults.js), for the makers. No player, account, hero or address: only what broke, where
-- in the code and in which scene, which version and what kind of browser. The same fault is one row that counts.
-- In a schema of its own: this is not part of the backups (tools/database.mjs looks at public and private).
create schema log;
revoke all on schema log from public, anon, authenticated;
create table log.faults (
  key text primary key,                    -- made from the version, the place and the message
  version text not null, place text not null, message text not null, trail text not null,
  scenes text[] not null default '{}', browsers text[] not null default '{}',   -- at most 8 different ones
  times integer not null default 1,
  first_at timestamptz not null default now(), last_at timestamptz not null default now()
);
revoke all on log.faults from public, anon, authenticated;
create function private.one_more(l text[], t text) returns text[] language sql immutable set search_path = '' as
$$ select case when t = '' or t = any(l) or pg_catalog.cardinality(l) >= 8 then l else pg_catalog.array_append(l, t) end $$;
-- A line of text from a phone: what does not fit is refused, not repaired.
create function private.line(j jsonb, most integer) returns text language plpgsql immutable set search_path = '' as $$
begin
  if pg_catalog.jsonb_typeof(j) is distinct from 'string' or pg_catalog.length(j #>> '{}') > most then raise exception 'bad_fault'; end if;
  return j #>> '{}';
end $$;
-- Gone 30 days after it last happened.
create function private.old_faults() returns void language sql security definer set search_path = '' as
$$ delete from log.faults where last_at < now() - interval '30 days' $$;
-- Anyone can call this, so a flood stops: at most 200 new faults a day.
create function public.report_fault(p_fault jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare v text; p text; m text; t text; s text; b text; k text;
begin
  if pg_catalog.jsonb_typeof(p_fault) is distinct from 'object' or pg_catalog.octet_length(p_fault::text) > 4000 then raise exception 'bad_fault'; end if;
  v := private.line(p_fault->'version', 20); p := private.line(p_fault->'place', 100); m := private.line(p_fault->'message', 200); t := private.line(p_fault->'trail', 900);
  s := private.line(p_fault->'scene', 80); b := private.line(p_fault->'browser', 60);
  if v !~ '^[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}$' or p !~ '^[A-Za-z0-9_./-]+:[0-9]+$' or m = '' or s !~ '^[A-Za-z0-9_: -]*$' or b !~ '^[A-Za-z0-9 ]*$' then raise exception 'bad_fault'; end if;
  k := pg_catalog.md5(v || '|' || p || '|' || m);
  update log.faults f set times = least(f.times + 1, 1000000000), last_at = now(), trail = t, scenes = private.one_more(f.scenes, s), browsers = private.one_more(f.browsers, b) where f.key = k;
  if found then return; end if;
  perform private.old_faults();
  if (select count(*) from log.faults where first_at > now() - interval '1 day') >= 200 then raise exception 'too_many'; end if;
  insert into log.faults (key, version, place, message, trail, scenes, browsers) values (k, v, p, m, t, private.one_more('{}', s), private.one_more('{}', b))
    on conflict (key) do update set times = log.faults.times + 1, last_at = now();
end $$;
-- For the logbook (dashboard/): the newest first, and taking away one that is solved.
create function public.faults() returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not_allowed' using errcode = '42501'; end if;
  perform private.old_faults();
  return (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(f) order by f.last_at desc), '[]') from (select * from log.faults order by last_at desc limit 100) f);
end $$;
create function public.fault_solved(p_key text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from log.faults where key = p_key;
end $$;
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.report_fault(jsonb), public.faults(), public.fault_solved(text) from public, anon, authenticated;
grant execute on function public.report_fault(jsonb) to anon, authenticated;
grant execute on function public.faults(), public.fault_solved(text) to authenticated;
