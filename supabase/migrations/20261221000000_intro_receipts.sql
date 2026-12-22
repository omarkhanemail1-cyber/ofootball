-- One durable receipt per player. No nickname, email or session data.
create table public.of_intro_receipts (
  player_id uuid primary key default auth.uid() references auth.users(id) on delete cascade
);
alter table public.of_intro_receipts enable row level security;
revoke all on public.of_intro_receipts from public, anon, authenticated;
grant insert, select on public.of_intro_receipts to authenticated;
create policy own_receipt on public.of_intro_receipts for select to authenticated
  using (player_id = (select auth.uid()));
create policy record_entry on public.of_intro_receipts for insert to authenticated
  with check (player_id = (select auth.uid()));

create function public.of_claim_intro() returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.of_intro_receipts default values on conflict do nothing;
  return found;
end;
$$;
revoke all on function public.of_claim_intro() from public, anon;
grant execute on function public.of_claim_intro() to authenticated;
