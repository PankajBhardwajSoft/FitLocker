// Run: node --env-file=.env.local tests/security-tamper.mjs  (uses only the public anon key)
// Tampering tests against the real Supabase API with the public anon key, as two throwaway users.
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL, KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const tag = Date.now().toString(36);
const results = [];
const rec = (name, pass, detail) => { results.push({ name, pass, detail }); };
async function api(path, { token, method = "GET", body, headers = {} } = {}) {
  const r = await fetch(URL_ + path, { method, headers: { apikey: KEY, Authorization: `Bearer ${token ?? KEY}`, "content-type": "application/json", Prefer: "return=representation", ...headers }, body: body && JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch {}
  return { status: r.status, j };
}
async function signup(n) {
  const email = `fitlocker.sectest.${tag}.${n}@example.com`;
  const password = crypto.randomUUID() + "Aa1!";
  const r = await api("/auth/v1/signup", { method: "POST", body: { email, password } });
  if (!r.j?.access_token) throw new Error("signup failed " + r.status + " " + JSON.stringify(r.j?.msg ?? r.j?.error_code));
  return { email, token: r.j.access_token, id: r.j.user.id };
}
const A = await signup("a"), B = await signup("b");
// A buys one cheap light item (no delivery) through the real checkout function.
const v = (await api("/rest/v1/product_variants?select=id,price,stock,weight_kg,products!inner(is_active)&stock=gt.5&weight_kg=lte.20&products.is_active=eq.true&order=price.asc&limit=1")).j[0];
await api("/rest/v1/cart_items", { token: A.token, method: "POST", body: { user_id: A.id, variant_id: v.id, quantity: 1 } });
const ord = await api("/rest/v1/rpc/place_order", { token: A.token, method: "POST", body: { p_ship_name: "Test", p_ship_address: "1 Test Rd", p_city: "Delhi", p_pincode: "110001" } });
const orderId = ord.j;
rec("A's real order is placed and priced by the server", typeof orderId === "number", { orderId });
const o = (await api(`/rest/v1/orders?id=eq.${orderId}&select=total,subtotal,delivery_charge`, { token: A.token })).j?.[0];
rec("Order total equals DB price (no delivery under 20 kg)", o?.total === v.price && o?.delivery_charge === 0, { o, price: v.price });
await api("/rest/v1/cart_items", { token: A.token, method: "POST", body: { user_id: A.id, variant_id: v.id, quantity: 1 } });

// B tries to reach A's data.
let r = await api(`/rest/v1/orders?id=eq.${orderId}`, { token: B.token });
rec("B cannot read A's order by id", r.status === 200 && r.j.length === 0, r.status);
r = await api(`/rest/v1/orders?select=id`, { token: B.token });
rec("B listing all orders sees none", r.j?.length === 0, r.j?.length);
r = await api(`/rest/v1/order_items?order_id=eq.${orderId}`, { token: B.token });
rec("B cannot read A's order items", r.j?.length === 0, r.j?.length);
r = await api(`/rest/v1/cart_items?user_id=eq.${A.id}`, { token: B.token });
rec("B cannot read A's cart", r.j?.length === 0, r.j?.length);
r = await api(`/rest/v1/cart_items?user_id=eq.${A.id}`, { token: B.token, method: "PATCH", body: { quantity: 9 } });
rec("B cannot change A's cart", Array.isArray(r.j) && r.j.length === 0, r.status);
r = await api(`/rest/v1/cart_items?user_id=eq.${A.id}`, { token: B.token, method: "DELETE" });
const aCart = (await api(`/rest/v1/cart_items?select=id`, { token: A.token })).j;
rec("B cannot delete A's cart", aCart?.length === 1, aCart?.length);
r = await api(`/rest/v1/cart_items`, { token: B.token, method: "POST", body: { user_id: A.id, variant_id: v.id, quantity: 1 } });
rec("B cannot add items to A's cart", r.status >= 400, r.status);
r = await api(`/rest/v1/profiles?id=eq.${A.id}`, { token: B.token });
rec("B cannot read A's profile", r.j?.length === 0, r.j?.length);

// Faking orders, prices and roles.
r = await api(`/rest/v1/orders`, { token: B.token, method: "POST", body: { user_id: B.id, subtotal: 1, delivery_charge: 0, total: 1, ship_name: "x", ship_address: "x", city: "x", pincode: "110001", payment_ref: "FAKE" } });
rec("B cannot insert an order with own total", r.status >= 400, r.status);
r = await api(`/rest/v1/orders?id=eq.${orderId}`, { token: A.token, method: "PATCH", body: { total: 1, status: "delivered" } });
const after = (await api(`/rest/v1/orders?id=eq.${orderId}&select=total`, { token: A.token })).j?.[0];
rec("A cannot change own order total or status", after?.total === o?.total, { status: r.status, after });
r = await api(`/rest/v1/order_items`, { token: A.token, method: "POST", body: { order_id: orderId, product_name: "x", variant_label: "x", weight_kg: 1, unit_price: 1, quantity: 1 } });
rec("A cannot add items to own order", r.status >= 400, r.status);
r = await api(`/rest/v1/product_variants?id=eq.${v.id}`, { token: B.token, method: "PATCH", body: { price: 1, stock: 99999 } });
const v2 = (await api(`/rest/v1/product_variants?id=eq.${v.id}&select=price`)).j[0];
rec("Shopper cannot change price or stock", v2.price === v.price, { status: r.status, price: v2.price });
r = await api(`/rest/v1/products`, { token: B.token, method: "POST", body: { name: "x", slug: "x-" + tag, category_id: 1, material: "x", description: "x" } });
rec("Shopper cannot add products", r.status >= 400, r.status);
r = await api(`/rest/v1/profiles?id=eq.${B.id}`, { token: B.token, method: "PATCH", body: { role: "admin" } });
const role = (await api(`/rest/v1/profiles?id=eq.${B.id}&select=role`, { token: B.token })).j?.[0]?.role;
rec("Shopper cannot make self admin", role === "user", { status: r.status, role });
r = await api(`/rest/v1/rpc/place_order`, { method: "POST", body: { p_ship_name: "x", p_ship_address: "x", p_city: "x", p_pincode: "110001" } });
rec("Logged-out visitor cannot call checkout function", r.status >= 400, r.status);
r = await api(`/rest/v1/cart_items?user_id=eq.${B.id}`, { token: B.token, method: "POST", body: { user_id: B.id, variant_id: v.id, quantity: 100000 } });
r = await api(`/rest/v1/rpc/place_order`, { token: B.token, method: "POST", body: { p_ship_name: "x", p_ship_address: "x", p_city: "x", p_pincode: "110001" } });
rec("Checkout refuses quantity above stock even via API", r.status >= 400 && /stock/i.test(r.j?.message ?? ""), { status: r.status, msg: r.j?.message });
await api(`/rest/v1/cart_items?user_id=eq.${B.id}`, { token: B.token, method: "PATCH", body: { quantity: 1 } });
r = await api(`/rest/v1/rpc/place_order`, { token: B.token, method: "POST", body: { p_ship_name: "x".repeat(200000), p_ship_address: "x", p_city: "x", p_pincode: "110001" } });
rec("Checkout refuses huge shipping text via API", r.status >= 400 && !/stock/i.test(r.j?.message ?? ""), { status: r.status, msg: r.j?.message?.slice(0, 60) });
r = await api(`/rest/v1/rpc/admin_set_order_status`, { token: B.token, method: "POST", body: { p_order: orderId, p_status: "rejected" } });
rec("Shopper cannot change an order's status", r.status >= 400, r.status);
r = await api(`/rest/v1/rpc/admin_order_customer`, { token: B.token, method: "POST", body: { p_order: orderId } });
rec("Shopper cannot read customer emails", r.status >= 400, r.status);
const up = await fetch(`${URL_}/storage/v1/object/product-images/sectest-${tag}.png`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${B.token}`, "content-type": "image/png" }, body: new Uint8Array([137, 80, 78, 71]) });
rec("Shopper cannot upload product photos", up.status >= 400, up.status);
r = await api(`/rest/v1/reviews`, { token: B.token, method: "POST", body: { product_id: 1, user_id: B.id, rating: 5, body: "never bought it" } });
rec("Non-buyer cannot post a review", r.status >= 400, r.status);

for (const r of results) console.log(r.pass ? "PASS" : "FAIL", r.name);
console.log("Test users:", A.id, B.id, "(delete them and their orders afterwards; see README)");
