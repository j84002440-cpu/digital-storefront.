alter table public.profiles
  add column is_platform_admin boolean not null default false;

revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;

create table public.creator_payouts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete restrict,
  store_owner_id uuid references auth.users (id) on delete set null,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'PKR' check (currency = 'PKR'),
  payment_reference text not null check (char_length(trim(payment_reference)) between 1 and 160),
  notes text not null default '' check (char_length(notes) <= 500),
  paid_by uuid references auth.users (id) on delete set null,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index creator_payouts_owner_paid_idx on public.creator_payouts (store_owner_id, paid_at desc);
alter table public.creator_payouts enable row level security;

create policy "Creators can read their payout records"
  on public.creator_payouts for select to authenticated
  using ((select auth.uid()) = store_owner_id);

grant select on public.creator_payouts to authenticated;
grant all on public.creator_payouts to service_role;

create function public.record_creator_payout(
  p_admin_id uuid,
  p_order_id uuid,
  p_amount numeric,
  p_payment_reference text,
  p_notes text
)
returns setof public.creator_payouts
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_order public.orders%rowtype;
  created_payout public.creator_payouts%rowtype;
begin
  if not exists (
    select 1
    from public.profiles
    where id = p_admin_id
      and is_platform_admin = true
  ) then
    raise exception 'Platform administrator access is required';
  end if;

  if p_amount is null
    or p_amount <= 0
    or p_payment_reference is null
    or char_length(trim(p_payment_reference)) not between 1 and 160
    or char_length(coalesce(p_notes, '')) > 500
  then
    raise exception 'Invalid creator payout details';
  end if;

  select *
  into selected_order
  from public.orders
  where id = p_order_id
  for update;

  if not found
    or selected_order.payment_status <> 'paid'
    or selected_order.settlement_status <> 'pending'
    or p_amount > selected_order.subtotal
  then
    raise exception 'Order is not available for settlement';
  end if;

  insert into public.creator_payouts (
    order_id,
    store_owner_id,
    amount,
    currency,
    payment_reference,
    notes,
    paid_by
  )
  values (
    selected_order.id,
    selected_order.store_owner_id,
    p_amount,
    selected_order.currency,
    trim(p_payment_reference),
    coalesce(p_notes, ''),
    p_admin_id
  )
  returning * into created_payout;

  update public.orders
  set settlement_status = 'paid'
  where id = selected_order.id;

  return next created_payout;
end;
$$;

revoke all on function public.record_creator_payout(uuid, uuid, numeric, text, text) from public, anon, authenticated;
grant execute on function public.record_creator_payout(uuid, uuid, numeric, text, text) to service_role;

create function public.get_platform_admin_metrics(p_admin_id uuid)
returns table (
  total_stores bigint,
  total_products bigint,
  total_orders bigint,
  paid_orders bigint,
  gross_paid_volume numeric,
  pending_settlements bigint
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.profiles
    where id = p_admin_id
      and is_platform_admin = true
  ) then
    raise exception 'Platform administrator access is required';
  end if;

  return query
  select
    (select count(*) from public.stores where is_published = true),
    (select count(*) from public.products),
    (select count(*) from public.orders),
    (select count(*) from public.orders where payment_status = 'paid'),
    coalesce((select sum(subtotal) from public.orders where payment_status = 'paid'), 0),
    (select count(*) from public.orders where payment_status = 'paid' and settlement_status = 'pending');
end;
$$;

revoke all on function public.get_platform_admin_metrics(uuid) from public, anon, authenticated;
grant execute on function public.get_platform_admin_metrics(uuid) to service_role;
