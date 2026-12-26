-- Qadam Footwear — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Deploy via Supabase SQL Editor or CLI before connecting production keys.

create extension if not exists "pgcrypto";

-- 1. Profiles table linked to Supabase Auth users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  city text,
  role text not null default 'customer' check (role in ('customer', 'wholesale', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Brands catalog (Pakistani manufacturing lines + international brands)
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  origin_type text not null check (origin_type in ('local', 'international')),
  origin_city text,
  description text,
  created_at timestamptz not null default now()
);

-- 3. Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sku text unique not null,
  name text not null,
  brand_id uuid references public.brands (id) on delete set null,
  audience text not null check (audience in ('men', 'women', 'kids')),
  category text not null check (category in ('sneakers', 'sports', 'formal', 'casual')),
  origin_type text not null check (origin_type in ('local', 'international')),
  retail_price_pkr integer not null check (retail_price_pkr > 0),
  wholesale_unit_pkr integer not null check (wholesale_unit_pkr > 0),
  moq_pairs integer not null default 12 check (moq_pairs >= 1),
  description text not null,
  upper_material text,
  sole_material text,
  featured boolean not null default false,
  active boolean not null default true,
  image_url text not null,
  created_at timestamptz not null default now()
);

-- 4. Product variants (colorways + UK sizes + live stock)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  colorway text not null,
  color_hex text not null,
  size_uk text not null,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  unique (product_id, colorway, size_uk)
);

-- 5. Orders table (Retail + Wholesale orders)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references public.profiles (id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  city text not null,
  postal_code text,
  payment_method text not null check (payment_method in ('cod', 'jazzcash', 'easypaisa', 'bank_transfer')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'verified', 'failed')),
  status text not null default 'confirmed' check (status in ('confirmed', 'preparing', 'dispatched', 'delivered', 'cancelled')),
  subtotal_pkr integer not null check (subtotal_pkr >= 0),
  discount_pkr integer not null default 0 check (discount_pkr >= 0),
  shipping_pkr integer not null default 0 check (shipping_pkr >= 0),
  total_pkr integer not null check (total_pkr >= 0),
  promo_code text,
  created_at timestamptz not null default now()
);

-- 6. Order items table
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  order_type text not null check (order_type in ('retail', 'wholesale')),
  colorway text not null,
  size_label text not null,
  unit_price_pkr integer not null check (unit_price_pkr >= 0),
  quantity integer not null check (quantity > 0),
  line_total_pkr integer not null check (line_total_pkr >= 0)
);

-- 7. Wholesale / distributor inquiries
create table if not exists public.wholesale_inquiries (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  city text not null,
  buyer_type text not null check (buyer_type in ('retailer', 'reseller', 'distributor')),
  estimated_pairs integer not null check (estimated_pairs >= 12),
  notes text,
  status text not null default 'new' check (status in ('new', 'reviewing', 'quoted', 'approved')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wholesale_inquiries enable row level security;

-- Helper function to check admin role safely
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Public read access for catalog
create policy "Public read brands" on public.brands for select using (true);
create policy "Public read active products" on public.products for select using (active = true or public.is_admin());
create policy "Public read variants" on public.product_variants for select using (true);

-- Admin write access for catalog
create policy "Admin manage brands" on public.brands for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

-- Profile policies
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- Order policies (server-side Netlify Function inserts via service role key)
create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id or public.is_admin());
create policy "Admin update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "Users read own order items" on public.order_items for select using (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and (orders.user_id = auth.uid() or public.is_admin())
  )
);

-- Wholesale inquiries policies
create policy "Anyone can submit wholesale inquiry" on public.wholesale_inquiries for insert with check (true);
create policy "Admin read manage wholesale inquiries" on public.wholesale_inquiries for select using (public.is_admin());
create policy "Admin update wholesale inquiries" on public.wholesale_inquiries for update using (public.is_admin());

-- Storage bucket for product imagery (public read, admin write)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Admin upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());
