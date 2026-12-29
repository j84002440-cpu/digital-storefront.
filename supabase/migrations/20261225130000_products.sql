alter table public.stores
  add constraint stores_id_owner_unique unique (id, owner_id);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null,
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  slug text not null check (char_length(slug) between 1 and 140)
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 5000),
  category text not null check (category in (
    'ebooks-guides',
    'templates',
    'wallpapers',
    'digital-planners',
    'design-resources',
    'online-courses'
  )),
  price numeric(10, 2) not null default 0 check (price >= 0),
  currency text not null default 'PKR' check (currency = 'PKR'),
  status text not null default 'draft' check (status in ('draft', 'published')),
  cover_image_path text,
  file_path text,
  file_name text,
  file_size bigint check (file_size is null or file_size >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_store_owner_fkey
    foreign key (store_id, owner_id)
    references public.stores (id, owner_id)
    on delete cascade,
  constraint products_store_slug_unique unique (store_id, slug),
  constraint products_published_requires_file check (
    status = 'draft' or file_path is not null
  )
);

alter table public.products enable row level security;

create policy "Store owners can read their products"
  on public.products for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Store owners can create their products"
  on public.products for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Store owners can update their products"
  on public.products for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Store owners can delete their products"
  on public.products for delete to authenticated
  using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.products to authenticated;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'product-covers',
    'product-covers',
    true,
    5242880,
    array['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'digital-products',
    'digital-products',
    false,
    52428800,
    array[
      'application/pdf',
      'application/zip',
      'application/x-zip-compressed',
      'application/epub+zip',
      'image/png',
      'image/jpeg',
      'image/webp',
      'audio/mpeg',
      'video/mp4',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ]
  )
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Product owners can upload product assets" on storage.objects;
create policy "Product owners can upload product assets"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('product-covers', 'digital-products')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Product owners can read their digital files" on storage.objects;
create policy "Product owners can read their digital files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'digital-products'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Product owners can delete their assets" on storage.objects;
create policy "Product owners can delete their assets"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('product-covers', 'digital-products')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
