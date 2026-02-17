-- Remove owner-based policies and allow public order creation and reading
drop policy if exists "Users can view their own orders" on public.orders;
drop policy if exists "Users can insert their own orders" on public.orders;
drop policy if exists "Users can view their own order items" on public.order_items;

-- Allow public read/write for orders (guest checkout)
drop policy if exists "Public orders read" on public.orders;
drop policy if exists "Public orders insert" on public.orders;
drop policy if exists "Public order items read" on public.order_items;

create policy "Public orders read"
on public.orders
for select
using (true);

create policy "Public orders insert"
on public.orders
for insert
with check (true);

-- Allow public read for order items (so order details can be viewed)
create policy "Public order items read"
on public.order_items
for select
using (true);
