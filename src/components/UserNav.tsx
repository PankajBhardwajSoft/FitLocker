import Link from "next/link";
import { adminCheck } from "@/lib/admin";
import { logOut } from "@/app/login/actions";

// Reads the session cookie, so the header renders it inside <Suspense>.
export default async function UserNav() {
  const { supabase, user, isAdmin } = await adminCheck();
  let count = 0;
  if (user) {
    const { data } = await supabase.from("cart_items").select("quantity");
    count = (data ?? []).reduce((s, r) => s + r.quantity, 0);
  }

  return (
    <div className="ml-auto flex items-center gap-4 text-sm font-medium md:ml-0">
      {user ? (
        <>
          {isAdmin && <Link href="/admin/products" className="font-semibold text-signal hover:text-graphite">Admin</Link>}
          <Link href="/orders" className="hidden text-graphite/70 hover:text-graphite sm:inline">Orders</Link>
          <form action={logOut}>
            <button className="text-graphite/70 hover:text-graphite">Log out</button>
          </form>
        </>
      ) : (
        <Link href="/login" className="text-graphite/70 hover:text-graphite">Log in</Link>
      )}
      <Link href="/cart" className="flex items-center gap-2" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
        Cart
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-graphite px-1 text-[11px] font-bold text-chalk">{count}</span>
      </Link>
    </div>
  );
}
