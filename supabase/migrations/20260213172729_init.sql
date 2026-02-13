-- Enable UUID extension in public schema
create extension if not exists "uuid-ossp" with schema public;

-- Ensure the uuid_generate_v4 function is available in the public schema
create or replace function public.uuid_generate_v4()
returns uuid
as $$
  select gen_random_uuid();
$$ language sql;

-- ============================================
-- MENU ITEMS
-- ============================================

create table public.menu_items (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  price numeric(10,2) not null check (price > 0),
  image_url text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ============================================
-- ORDER STATUSES (LOOKUP TABLE)
-- ============================================

create table public.order_statuses (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  label text not null,
  sort_order integer not null,
  created_at timestamptz default now()
);

-- Seed default statuses
insert into public.order_statuses (code, label, sort_order)
values
  ('ORDER_RECEIVED', 'Order Received', 1),
  ('PREPARING', 'Preparing', 2),
  ('OUT_FOR_DELIVERY', 'Out for Delivery', 3),
  ('DELIVERED', 'Delivered', 4),
  ('CANCELLED', 'Cancelled', 5);

-- ============================================
-- ORDERS
-- ============================================

create table public.orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_name text not null,
  address text not null,
  phone text not null,
  status_id uuid not null references public.order_statuses(id),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- ORDER ITEMS
-- ============================================

create table public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id),
  quantity integer not null check (quantity > 0),
  price_snapshot numeric(10,2) not null check (price_snapshot > 0)
);

-- ============================================
-- ENABLE RLS
-- ============================================

alter table public.menu_items enable row level security;
alter table public.order_statuses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Menu: public read
create policy "Public menu read"
on public.menu_items
for select
using (is_active = true);

-- Order statuses: public read
create policy "Public status read"
on public.order_statuses
for select
using (true);

-- Orders: owner select
create policy "Users can view their own orders"
on public.orders
for select
using (auth.uid() = user_id);

-- Orders: owner insert
create policy "Users can insert their own orders"
on public.orders
for insert
with check (auth.uid() = user_id);

-- Order items: owner select
create policy "Users can view their own order items"
on public.order_items
for select
using (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
    and orders.user_id = auth.uid()
  )
);
