-- A hero that was counted without an account counts again as new when it joins an account. Take the first one off its day.
create or replace function public.tally_forget(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare made timestamptz;
begin
  delete from private.guests where id = p_id returning made_at into made;
  if found then update private.days set heroes = greatest(heroes - 1, 0) where day = (made at time zone 'Europe/Amsterdam')::date; end if;
end $$;
