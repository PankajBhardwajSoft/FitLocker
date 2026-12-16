-- Admin order status: placed ('paid') -> accepted or rejected; accepted -> shipped or rejected;
-- shipped -> delivered. Rejecting puts the stock back in the same transaction.
alter table public.orders
  add column status_updated_at timestamptz,
  add constraint orders_status_valid check (status in ('paid', 'accepted', 'rejected', 'shipped', 'delivered'));

create function public.admin_set_order_status(p_order int, p_status text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_old text;
begin
  if not public.is_admin() then raise exception 'Only admins can change orders'; end if;

  select status into v_old from public.orders where id = p_order for update;
  if v_old is null then raise exception 'Order not found'; end if;

  if not (
       (v_old = 'paid'     and p_status in ('accepted', 'rejected'))
    or (v_old = 'accepted' and p_status in ('shipped', 'rejected'))
    or (v_old = 'shipped'  and p_status = 'delivered')
  ) then
    raise exception 'An order that is % cannot be marked %', v_old, p_status;
  end if;

  if p_status = 'rejected' then
    update public.product_variants v set stock = v.stock + oi.quantity
      from public.order_items oi
     where oi.order_id = p_order and oi.variant_id = v.id;
  end if;

  update public.orders set status = p_status, status_updated_at = now() where id = p_order;
  return p_status;
end $$;

-- Customer emails live in auth.users, which pages cannot read. Admins only.
create function public.admin_order_customer(p_order int) returns table (full_name text, email text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Only admins can see customer details'; end if;
  return query
    select p.full_name, u.email::text
      from public.orders o
      join public.profiles p on p.id = o.user_id
      join auth.users u on u.id = o.user_id
     where o.id = p_order;
end $$;

revoke execute on function public.admin_set_order_status(int, text) from public, anon;
grant execute on function public.admin_set_order_status(int, text) to authenticated;
revoke execute on function public.admin_order_customer(int) from public, anon;
grant execute on function public.admin_order_customer(int) to authenticated;
