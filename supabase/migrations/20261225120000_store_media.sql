alter table public.stores
  add column if not exists logo_path text,
  add column if not exists cover_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'store-assets',
  'store-assets',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Store owners can upload their store assets" on storage.objects;
create policy "Store owners can upload their store assets"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Store owners can delete their store assets" on storage.objects;
create policy "Store owners can delete their store assets"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'store-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
