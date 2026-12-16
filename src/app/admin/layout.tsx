import Link from "next/link";

// Navigation only. Every admin page and action checks the role itself on the server.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="mb-8 flex flex-wrap items-baseline gap-6 border-b border-graphite/10 pb-4">
        <p className="font-display text-2xl font-black uppercase">Admin</p>
        <nav className="flex gap-5 text-sm font-medium text-graphite/70">
          <Link href="/admin/products" className="hover:text-graphite">Products</Link>
          <Link href="/admin/products/new" className="hover:text-graphite">Add product</Link>
          <Link href="/admin/orders" className="hover:text-graphite">Orders</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
