drop policy if exists "Users can view their own orders" on public.orders;
drop policy if exists "Users can insert their own orders" on public.orders;
drop policy if exists "Users can view their own order items" on public.order_items;

alter table public.orders drop column if exists user_id;

create policy "Public orders read"
on public.orders
for select
using (true);

create policy "Public orders insert"
on public.orders
for insert
with check (true);

create policy "Public order items read"
on public.order_items
for select
using (true);

create policy "Public order items insert"
on public.order_items
for insert
with check (true);
