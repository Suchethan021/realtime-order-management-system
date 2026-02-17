-- Allow public update on orders (needed for status updates via edge functions using service role)
-- Also enable realtime on orders table
drop policy if exists "Public orders update" on public.orders;

create policy "Public orders update"
on public.orders
for update
using (true)
with check (true);

-- Enable realtime for the orders table
alter publication supabase_realtime add table public.orders;
