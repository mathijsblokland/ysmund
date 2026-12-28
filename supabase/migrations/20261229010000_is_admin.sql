-- Does the player who is signed in belong to the makers? The game then shows heroes as files (js/engine.js: canFile).
-- It only shows a button; everything that matters is checked in the database itself.
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from private.admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;
