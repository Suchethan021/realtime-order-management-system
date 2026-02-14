create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz default now()
);

alter table public.menu_items
add column if not exists category_id uuid references public.categories(id);

alter table public.categories enable row level security;

drop policy if exists "Public categories read" on public.categories;

create policy "Public categories read"
on public.categories
for select
using (true);
