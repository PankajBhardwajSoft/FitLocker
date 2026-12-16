-- Security hardening found by tampering tests (16 Dec).
-- 1) The checkout form trims shipping text, but calling place_order() directly did not.
--    Put the same limits in the database so no route can store oversized text.
alter table public.orders
  add constraint orders_ship_name_len    check (char_length(ship_name)    <= 80),
  add constraint orders_ship_address_len check (char_length(ship_address) <= 300),
  add constraint orders_city_len         check (char_length(city)         <= 60);

-- 2) Reviews are not part of this build, but any logged-in user could write rows
--    straight into the table. Remove the write rules so nobody can.
drop policy if exists "write own review" on public.reviews;
drop policy if exists "edit own review" on public.reviews;
