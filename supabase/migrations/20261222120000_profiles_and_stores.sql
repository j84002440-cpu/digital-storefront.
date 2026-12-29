create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 1 and 80),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  store_name text not null check (char_length(trim(store_name)) between 1 and 60),
  username text not null unique
    check (char_length(username) between 3 and 30)
    check (username ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 240),
  social_links jsonb not null default '{"instagram":"","tiktok":"","youtube":""}'::jsonb,
  theme text not null default 'botanical' check (theme in ('botanical', 'editorial', 'studio')),
  brand_color text not null default '#1f6f45' check (brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  typography text not null default 'sans' check (typography in ('sans', 'serif')),
  product_layout text not null default 'grid' check (product_layout in ('grid', 'list')),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.stores enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users can read their own store"
  on public.stores for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Users can create their own store"
  on public.stores for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Users can update their own store"
  on public.stores for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users can delete their own store"
  on public.stores for delete to authenticated
  using ((select auth.uid()) = owner_id);

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.stores to authenticated;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger stores_set_updated_at
  before update on public.stores
  for each row execute function public.set_updated_at();

create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  display_name text;
  base_username text;
  store_username text;
begin
  display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Creator'
  );

  base_username := trim(both '-' from lower(regexp_replace(display_name, '[^a-zA-Z0-9]+', '-', 'g')));
  if base_username = '' then
    base_username := 'creator';
  end if;
  store_username := trim(both '-' from left(base_username, 17)) || '-' || right(replace(new.id::text, '-', ''), 12);

  insert into public.profiles (id, full_name)
  values (new.id, left(display_name, 80));

  insert into public.stores (owner_id, store_name, username)
  values (new.id, left(display_name || chr(39) || 's Store', 60), store_username);

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

insert into public.profiles (id, full_name)
select
  users.id,
  left(coalesce(
    nullif(trim(users.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(users.email, ''), '@', 1), ''),
    'Creator'
  ), 80)
from auth.users as users
on conflict (id) do nothing;

insert into public.stores (owner_id, store_name, username)
with existing_users as (
  select
    users.id,
    left(coalesce(
      nullif(trim(users.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(users.email, ''), '@', 1), ''),
      'Creator'
    ), 80) as display_name,
    trim(both '-' from lower(regexp_replace(
      coalesce(
        nullif(trim(users.raw_user_meta_data ->> 'full_name'), ''),
        nullif(split_part(coalesce(users.email, ''), '@', 1), ''),
        'creator'
      ),
      '[^a-zA-Z0-9]+', '-', 'g'
    ))) as base_username
  from auth.users as users
)
select
  existing_users.id,
  left(existing_users.display_name || chr(39) || 's Store', 60),
  trim(both '-' from left(coalesce(nullif(existing_users.base_username, ''), 'creator'), 17))
    || '-' || right(replace(existing_users.id::text, '-', ''), 12)
from existing_users
on conflict (owner_id) do nothing;
