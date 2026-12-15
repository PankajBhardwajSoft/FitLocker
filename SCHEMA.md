# FitLocker — Tables

profiles        id (= auth user id), full_name, role ('user'|'admin', default 'user'), created_at
categories      id, name ('weights','mats','machines','bands'), slug
products        id, name, slug, category_id → categories, description, material, image_url,
                video_url (nullable), is_active, created_at
product_variants id, product_id → products, label ('2 kg','5 kg','Standard'), weight_kg (numeric),
                price (int, rupees), stock (int ≥ 0)
cart_items      id, user_id → profiles, variant_id → product_variants, quantity (>0),
                UNIQUE(user_id, variant_id)
orders          id, user_id → profiles, status ('paid'), subtotal, delivery_charge, total,
                ship_name, ship_address, city, pincode, payment_ref (fake), created_at
order_items     id, order_id → orders, variant_id → product_variants, product_name, variant_label,
                unit_price, quantity   (name/price copied so old orders don't change if admin edits)
reviews         id, product_id → products, user_id → profiles, rating (1–5), body, created_at,
                UNIQUE(product_id, user_id)
review_summaries product_id (PK) → products, summary, tags (text[]), review_count, updated_at

How they connect: a product has many variants; a cart row and an order item both point at a
variant (not a product), which is what lets "pick 5 kg" carry its own price and stock.

Security (RLS): anyone reads active products/variants/categories/reviews; a user reads/writes only
their own cart_items, orders, order_items, reviews; only role='admin' writes products/variants and
reads all orders. Checkout = one Postgres function that locks variant rows, checks stock,
inserts order + items, decrements stock, clears cart — all or nothing.
