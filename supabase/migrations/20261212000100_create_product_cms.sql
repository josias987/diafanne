create table public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default pg_catalog.now()
);

alter table public.site_admins enable row level security;
revoke all on table public.site_admins from anon, authenticated;
grant select on table public.site_admins to authenticated;

create policy "Diafanee admins can read their own access row"
  on public.site_admins
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.is_diafanee_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.site_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_diafanee_admin() from public;
grant execute on function public.is_diafanee_admin() to anon, authenticated;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(pg_catalog.btrim(name)) between 1 and 140),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null check (length(pg_catalog.btrim(category)) between 1 and 100),
  summary text not null default '' check (length(summary) <= 280),
  description text not null default '',
  ingredients text not null default '',
  instructions text not null default '',
  precautions text not null default '',
  image_path text,
  is_published boolean not null default false,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint published_products_need_an_image check (
    not is_published or nullif(pg_catalog.btrim(image_path), '') is not null
  )
);

create index products_public_order_idx
  on public.products (display_order, name)
  where is_published;

alter table public.products enable row level security;
revoke all on table public.products from anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update on table public.products to authenticated;

create policy "Anyone can view published products and admins can view all"
  on public.products
  for select
  to anon, authenticated
  using (is_published or (select public.is_diafanee_admin()));

create policy "Diafanee admins can create products"
  on public.products
  for insert
  to authenticated
  with check ((select public.is_diafanee_admin()));

create policy "Diafanee admins can update products"
  on public.products
  for update
  to authenticated
  using ((select public.is_diafanee_admin()))
  with check ((select public.is_diafanee_admin()));

create or replace function public.set_product_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on public.products
  for each row
  execute function public.set_product_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'diafanee-products',
  'diafanee-products',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Diafanee admins can view product image files"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'diafanee-products'
    and name like 'products/%'
    and (select public.is_diafanee_admin())
  );

create policy "Diafanee admins can upload product image files"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'diafanee-products'
    and name like 'products/%'
    and (select public.is_diafanee_admin())
  );

create policy "Diafanee admins can remove product image files"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'diafanee-products'
    and name like 'products/%'
    and (select public.is_diafanee_admin())
  );
