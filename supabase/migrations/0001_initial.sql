-- Sirie Parfum — Database Schema
-- Run in Supabase Dashboard → SQL Editor

create extension if not exists "uuid-ossp";
create type product_category as enum ('floral','oud','citrus','oriental','fresh','gift_set');
create type order_status as enum ('pending','confirmed','processing','shipped','delivered','cancelled','refunded');

-- Products
create table public.products (
  id uuid primary key default uuid_generate_v4(),
  name text not null, slug text not null unique,
  description text, short_description text,
  price numeric(12,0) not null check (price>=0),
  compare_at_price numeric(12,0),
  stock integer not null default 0 check (stock>=0),
  category product_category not null,
  size text not null default '50ml', sku text unique,
  image_url text, images text[] default '{}',
  featured boolean not null default false, active boolean not null default true,
  notes_top text, notes_heart text, notes_base text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- Auto updated_at
create or replace function update_updated_at() returns trigger language plpgsql as $$
begin new.updated_at=now(); return new; end; $$;
create trigger products_updated_at before update on public.products for each row execute function update_updated_at();

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, avatar_url text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles for each row execute function update_updated_at();

-- Auto-create profile on signup
create or replace function handle_new_user() returns trigger language plpgsql security definer as $$
begin insert into public.profiles(id,full_name) values(new.id, new.raw_user_meta_data->>'full_name'); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- Orders
create table public.orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id),
  status order_status not null default 'pending',
  total_amount numeric(12,0) not null, shipping_amount numeric(12,0) not null default 0,
  shipping_name text, shipping_phone text, shipping_address text,
  shipping_city text, shipping_province text, shipping_postal text,
  payment_method text, payment_reference text, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create trigger orders_updated_at before update on public.orders for each row execute function update_updated_at();

-- Order items
create table public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity>0),
  unit_price numeric(12,0) not null,
  product_name text not null, product_image text, size text not null
);

-- RLS
alter table public.products enable row level security;
create policy "Public read active products" on public.products for select using (active=true);

alter table public.profiles enable row level security;
create policy "Users own profile" on public.profiles for all using (auth.uid()=id);

alter table public.orders enable row level security;
create policy "Users read own orders" on public.orders for select using (auth.uid()=user_id);
create policy "Users create orders" on public.orders for insert with check (auth.uid()=user_id);

alter table public.order_items enable row level security;
create policy "Users read own order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id=order_id and o.user_id=auth.uid())
);

-- Indexes
create index idx_products_slug on public.products(slug);
create index idx_products_category on public.products(category) where active=true;
create index idx_products_featured on public.products(featured) where active=true;
create index idx_orders_user on public.orders(user_id, created_at desc);
