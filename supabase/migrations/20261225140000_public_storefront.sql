grant select (
  id,
  store_name,
  username,
  description,
  logo_path,
  cover_path,
  social_links,
  theme,
  brand_color,
  typography,
  product_layout,
  is_published
) on public.stores to anon;

create policy "Anyone can view published stores"
  on public.stores for select to public
  using (is_published = true);

grant select (
  id,
  store_id,
  title,
  slug,
  description,
  category,
  price,
  currency,
  status,
  cover_image_path,
  created_at
) on public.products to anon;

create policy "Anyone can view published products in published stores"
  on public.products for select to public
  using (
    status = 'published'
    and exists (
      select 1
      from public.stores
      where stores.id = products.store_id
        and stores.is_published = true
    )
  );
