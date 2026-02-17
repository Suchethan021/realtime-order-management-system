-- Make orders.user_id nullable for guest checkout
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'orders'
      and column_name = 'user_id'
  ) then
    alter table public.orders
    alter column user_id drop not null;
  end if;
end $$;
