-- Remembers for a while which accounts were deleted, so that putting back a backup (tools/database.mjs) does not bring
-- someone back who asked to be forgotten. Only the number of the account: with the account gone it leads to nobody.
-- Longer than the 30 days that a backup is kept, and then this goes too.
create table private.removed (user_id uuid primary key, at timestamptz not null default now());
revoke all on private.removed from public, anon, authenticated;
create function private.remember_removed() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from private.removed where at < now() - interval '45 days';
  insert into private.removed (user_id) values (old.user_id) on conflict (user_id) do update set at = now();
  return old;
end $$;
revoke all on function private.remember_removed() from public, anon, authenticated;
create trigger remember_removed after delete on public.profiles for each row execute function private.remember_removed();
