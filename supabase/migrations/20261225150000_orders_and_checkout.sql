create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  store_id uuid references public.stores (id) on delete set null,
  store_owner_id uuid references auth.users (id) on delete set null,
  store_name text not null,
  store_username text not null,
  buyer_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  currency text not null default 'PKR' check (currency = 'PKR'),
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  amount_minor bigint not null check (amount_minor >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'refunded')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_provider text not null check (payment_provider in ('safepay', 'free')),
  provider_tracker_token text unique,
  settlement_status text not null default 'pending'
    check (settlement_status in ('pending', 'paid', 'not_required')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_title text not null,
  product_slug text not null,
  category text not null,
  quantity integer not null default 1 check (quantity = 1),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  download_file_path text not null,
  download_file_name text not null,
  download_file_size bigint not null check (download_file_size >= 0),
  created_at timestamptz not null default now()
);

create table public.safepay_webhook_events (
  event_id text primary key,
  event_type text not null,
  tracker_token text,
  order_id uuid references public.orders (id) on delete set null,
  payload jsonb not null,
  received_at timestamptz not null default now()
);

create index orders_buyer_created_idx on public.orders (buyer_id, created_at desc);
create index orders_seller_created_idx on public.orders (store_owner_id, created_at desc);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_download_path_idx on public.order_items (download_file_path);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.safepay_webhook_events enable row level security;

create policy "Customers and store owners can read their orders"
  on public.orders for select to authenticated
  using (
    (select auth.uid()) = buyer_id
    or (select auth.uid()) = store_owner_id
  );

create policy "Customers and store owners can read order items"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and (
          orders.buyer_id = (select auth.uid())
          or orders.store_owner_id = (select auth.uid())
        )
    )
  );

grant select on public.orders, public.order_items to authenticated;
grant all on public.orders, public.order_items, public.safepay_webhook_events to service_role;

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create function public.create_checkout_order(
  p_store_username text,
  p_buyer_id uuid,
  p_customer_name text,
  p_customer_email text,
  p_product_ids uuid[],
  p_safepay_enabled boolean
)
returns setof public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_store record;
  selected_product record;
  created_order public.orders%rowtype;
  product_id uuid;
  order_total numeric(12, 2) := 0;
begin
  if p_buyer_id is null
    or p_customer_name is null
    or char_length(trim(p_customer_name)) not between 1 and 80
    or p_customer_email is null
    or char_length(trim(p_customer_email)) > 254
    or p_product_ids is null
    or cardinality(p_product_ids) < 1
    or cardinality(p_product_ids) > 20
    or cardinality(p_product_ids) <> (
      select count(distinct requested_product_id)
      from unnest(p_product_ids) as requested(requested_product_id)
    )
  then
    raise exception 'Invalid checkout details';
  end if;

  select id, owner_id, store_name, username
  into selected_store
  from public.stores
  where username = p_store_username
    and is_published = true
  for share;

  if not found then
    raise exception 'This store is not available for checkout';
  end if;

  for product_id in select unnest(p_product_ids)
  loop
    select
      id,
      title,
      slug,
      category,
      price,
      file_path,
      file_name,
      file_size
    into selected_product
    from public.products
    where id = product_id
      and store_id = selected_store.id
      and owner_id = selected_store.owner_id
      and status = 'published'
    for share;

    if not found or selected_product.file_path is null then
      raise exception 'A selected product is no longer available';
    end if;

    order_total := order_total + selected_product.price;
  end loop;

  if order_total > 0 and not coalesce(p_safepay_enabled, false) then
    raise exception 'Safepay is not configured for paid checkout';
  end if;

  insert into public.orders (
    order_number,
    store_id,
    store_owner_id,
    store_name,
    store_username,
    buyer_id,
    customer_name,
    customer_email,
    currency,
    subtotal,
    amount_minor,
    status,
    payment_status,
    payment_provider,
    settlement_status,
    paid_at
  )
  values (
    'DS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
    selected_store.id,
    selected_store.owner_id,
    selected_store.store_name,
    selected_store.username,
    p_buyer_id,
    trim(p_customer_name),
    lower(trim(p_customer_email)),
    'PKR',
    order_total,
    (order_total * 100)::bigint,
    case when order_total = 0 then 'paid' else 'pending' end,
    case when order_total = 0 then 'paid' else 'pending' end,
    case when order_total = 0 then 'free' else 'safepay' end,
    case when order_total = 0 then 'not_required' else 'pending' end,
    case when order_total = 0 then now() else null end
  )
  returning * into created_order;

  for product_id in select unnest(p_product_ids)
  loop
    select
      id,
      title,
      slug,
      category,
      price,
      file_path,
      file_name,
      file_size
    into selected_product
    from public.products
    where id = product_id
      and store_id = selected_store.id
      and owner_id = selected_store.owner_id
      and status = 'published'
    for share;

    insert into public.order_items (
      order_id,
      product_id,
      product_title,
      product_slug,
      category,
      unit_price,
      line_total,
      download_file_path,
      download_file_name,
      download_file_size
    )
    values (
      created_order.id,
      selected_product.id,
      selected_product.title,
      selected_product.slug,
      selected_product.category,
      selected_product.price,
      selected_product.price,
      selected_product.file_path,
      selected_product.file_name,
      selected_product.file_size
    );
  end loop;

  return next created_order;
end;
$$;

revoke all on function public.create_checkout_order(text, uuid, text, text, uuid[], boolean) from public, anon, authenticated;
grant execute on function public.create_checkout_order(text, uuid, text, text, uuid[], boolean) to service_role;

create function public.apply_safepay_webhook(
  p_event_id text,
  p_event_type text,
  p_tracker_token text,
  p_order_number text,
  p_amount_minor bigint,
  p_currency text,
  p_state text,
  p_payload jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  matched_order public.orders%rowtype;
begin
  if p_event_id is null or p_event_id = ''
    or p_event_type is null
    or p_payload is null
  then
    raise exception 'Invalid Safepay event';
  end if;

  if p_event_type not in ('payment.succeeded', 'payment.failed') then
    insert into public.safepay_webhook_events (
      event_id,
      event_type,
      tracker_token,
      payload
    )
    values (p_event_id, p_event_type, p_tracker_token, p_payload)
    on conflict (event_id) do nothing;
    return;
  end if;

  if p_tracker_token is null or p_tracker_token = '' then
    raise exception 'Safepay event has no tracker';
  end if;

  select *
  into matched_order
  from public.orders
  where provider_tracker_token = p_tracker_token
    and payment_provider = 'safepay'
  for update;

  if not found or (
    p_order_number is not null
    and matched_order.order_number <> p_order_number
  ) then
    raise exception 'Safepay tracker does not match an order';
  end if;

  insert into public.safepay_webhook_events (
    event_id,
    event_type,
    tracker_token,
    order_id,
    payload
  )
  values (
    p_event_id,
    p_event_type,
    p_tracker_token,
    matched_order.id,
    p_payload
  )
  on conflict (event_id) do nothing;

  if not found then
    return;
  end if;

  if p_event_type = 'payment.succeeded' then
    if p_state <> 'TRACKER_ENDED'
      or p_amount_minor is null
      or p_amount_minor <> matched_order.amount_minor
      or p_currency is distinct from matched_order.currency
    then
      raise exception 'Safepay payment does not match the order';
    end if;

    update public.orders
    set status = 'paid',
        payment_status = 'paid',
        settlement_status = 'pending',
        paid_at = coalesce(paid_at, now())
    where id = matched_order.id
      and payment_status in ('pending', 'failed');
  else
    update public.orders
    set status = 'failed',
        payment_status = 'failed'
    where id = matched_order.id
      and payment_status = 'pending';
  end if;
end;
$$;

revoke all on function public.apply_safepay_webhook(text, text, text, text, bigint, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.apply_safepay_webhook(text, text, text, text, bigint, text, text, jsonb) to service_role;
