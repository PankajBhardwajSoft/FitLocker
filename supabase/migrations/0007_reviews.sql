-- Reviews and ratings (brief extra). Migration 0005 removed all review write rules because
-- reviews were not built yet. This adds them back, tighter: only buyers may review.

-- True if the signed-in user has an order (not rejected) that contains this product.
create function public.has_bought(p_product int) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
      from public.order_items oi
      join public.orders o on o.id = oi.order_id
     where o.user_id = auth.uid()
       and o.status <> 'rejected'
       and oi.product_id = p_product
  );
$$;

alter table public.reviews
  add constraint reviews_body_len check (char_length(body) <= 1000);

-- Write your own review, only for a product you bought. One per product (existing unique key).
create policy "buyers write own review" on public.reviews for insert
  with check (user_id = auth.uid() and public.has_bought(product_id));
create policy "buyers edit own review" on public.reviews for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.has_bought(product_id));

-- Reviews for a product page, with the reviewer's first name only. Profiles stay private
-- (RLS), so this function returns just that one field.
create function public.product_reviews(p_product int)
returns table (id int, rating int, body text, created_at timestamptz, author text, mine boolean)
language sql stable security definer set search_path = '' as $$
  select r.id, r.rating, r.body, r.created_at,
         coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'A buyer'),
         r.user_id = auth.uid()
    from public.reviews r
    join public.profiles p on p.id = r.user_id
   where r.product_id = p_product
   order by r.created_at desc
   limit 100;
$$;
