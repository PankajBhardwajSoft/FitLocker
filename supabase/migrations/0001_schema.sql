-- FitLocker schema: tables, access rules (RLS) and the checkout function.
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.

-- ---------- Tables ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id serial primary key,
  name text not null unique,
  slug text not null unique
);

create table public.products (
  id serial primary key,
  name text not null,
  slug text not null unique,
  category_id int not null references public.categories (id),
  description text not null default '',
  material text not null,
  image_url text,
  image_credit text,
  video_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.product_variants (
  id serial primary key,
  product_id int not null references public.products (id) on delete cascade,
  label text not null,                       -- '2 kg', '5 kg', 'Standard'
  weight_kg numeric(6,2) not null check (weight_kg > 0),
  price int not null check (price > 0),      -- whole rupees
  stock int not null default 0 check (stock >= 0),
  unique (product_id, label)
);

create table public.cart_items (
  id serial primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  variant_id int not null references public.product_variants (id) on delete cascade,
  quantity int not null check (quantity > 0),
  added_at timestamptz not null default now(),
  unique (user_id, variant_id)
);

create table public.orders (
  id serial primary key,
  user_id uuid not null references public.profiles (id),
  status text not null default 'paid',
  subtotal int not null,
  delivery_charge int not null,
  total int not null,
  ship_name text not null,
  ship_address text not null,
  city text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  payment_ref text not null,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id serial primary key,
  order_id int not null references public.orders (id) on delete cascade,
  variant_id int references public.product_variants (id) on delete set null,
  product_id int references public.products (id) on delete set null,
  product_name text not null,                -- copied, so old orders never change
  variant_label text not null,
  weight_kg numeric(6,2) not null,
  unit_price int not null,
  quantity int not null check (quantity > 0)
);

create table public.reviews (
  id serial primary key,
  product_id int not null references public.products (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create table public.review_summaries (
  product_id int primary key references public.products (id) on delete cascade,
  summary text not null,
  tags text[] not null default '{}',
  review_count int not null,
  updated_at timestamptz not null default now()
);

create index on public.products (category_id);
create index on public.product_variants (product_id);
create index on public.orders (user_id);
create index on public.order_items (order_id);
create index on public.reviews (product_id);

-- ---------- New sign-ups get a profile with role 'user' ----------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Role check used by every admin rule ----------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- Row level security ----------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.review_summaries enable row level security;

-- profiles: read your own (admins read all); you may change your name, never your role
create policy "own profile or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "update own name" on public.profiles for update using (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;

-- catalogue: anyone can read; only admins write
create policy "read categories" on public.categories for select using (true);
create policy "read active products" on public.products for select using (is_active or public.is_admin());
create policy "admin writes products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "read variants" on public.product_variants for select using (true);
create policy "admin writes variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

-- cart: only your own rows
create policy "own cart" on public.cart_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- orders: read your own (admins read all). Created only by place_order().
create policy "own orders" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "own order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);

-- reviews: anyone reads; logged-in users write their own
create policy "read reviews" on public.reviews for select using (true);
create policy "write own review" on public.reviews for insert with check (user_id = auth.uid());
create policy "edit own review" on public.reviews for update using (user_id = auth.uid());
create policy "read summaries" on public.review_summaries for select using (true);

-- ---------- Checkout: one all-or-nothing transaction ----------
-- Delivery: Rs 199 once per order if any item's variant weighs more than 20 kg.
create function public.place_order(
  p_ship_name text, p_ship_address text, p_city text, p_pincode text
) returns int
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_subtotal int;
  v_heavy boolean;
  v_delivery int;
  v_order int;
  v_short text;
begin
  if v_user is null then raise exception 'Please log in to check out'; end if;

  -- Lock this user's variants so two checkouts can't oversell the same stock.
  perform 1 from public.product_variants v
    join public.cart_items c on c.variant_id = v.id
   where c.user_id = v_user
   for update of v;

  if not exists (select 1 from public.cart_items where user_id = v_user) then
    raise exception 'Your cart is empty';
  end if;

  select p.name || ' (' || v.label || ')' into v_short
    from public.cart_items c
    join public.product_variants v on v.id = c.variant_id
    join public.products p on p.id = v.product_id
   where c.user_id = v_user and (c.quantity > v.stock or not p.is_active)
   limit 1;
  if v_short is not null then raise exception 'Not enough stock for %', v_short; end if;

  select sum(v.price * c.quantity), bool_or(v.weight_kg > 20)
    into v_subtotal, v_heavy
    from public.cart_items c join public.product_variants v on v.id = c.variant_id
   where c.user_id = v_user;
  v_delivery := case when v_heavy then 199 else 0 end;

  insert into public.orders (user_id, subtotal, delivery_charge, total,
                             ship_name, ship_address, city, pincode, payment_ref)
  values (v_user, v_subtotal, v_delivery, v_subtotal + v_delivery,
          p_ship_name, p_ship_address, p_city, p_pincode,
          'FAKE-' || upper(substr(md5(random()::text), 1, 10)))
  returning id into v_order;

  insert into public.order_items (order_id, variant_id, product_id, product_name,
                                  variant_label, weight_kg, unit_price, quantity)
  select v_order, v.id, p.id, p.name, v.label, v.weight_kg, v.price, c.quantity
    from public.cart_items c
    join public.product_variants v on v.id = c.variant_id
    join public.products p on p.id = v.product_id
   where c.user_id = v_user;

  update public.product_variants v set stock = v.stock - c.quantity
    from public.cart_items c where c.variant_id = v.id and c.user_id = v_user;

  delete from public.cart_items where user_id = v_user;
  return v_order;
end $$;

revoke execute on function public.place_order(text, text, text, text) from public, anon;
grant execute on function public.place_order(text, text, text, text) to authenticated;
