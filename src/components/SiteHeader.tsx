import Link from "next/link";

// Log in and Cart are placeholders until the accounts and cart steps wire them up.
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-graphite/10 bg-chalk/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-black uppercase tracking-tight">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-sm bg-graphite text-sm text-chalk">F</span>
          FitLocker
        </Link>

        <nav className="hidden gap-6 text-sm font-medium text-graphite/70 lg:flex">
          <Link href="/shop" className="hover:text-graphite">Shop all</Link>
          {["Weights", "Mats", "Machines", "Bands"].map((c) => (
            <Link key={c} href={`/shop?category=${c.toLowerCase()}`} className="hover:text-graphite">{c}</Link>
          ))}
        </nav>

        <form action="/shop" role="search" className="ml-auto hidden flex-1 justify-end md:flex">
          <input
            type="search"
            name="q"
            aria-label="Search equipment"
            placeholder="Search equipment"
            className="w-full max-w-xs border-b border-graphite/25 bg-transparent py-1.5 text-sm outline-none placeholder:text-graphite/45 focus:border-signal"
          />
        </form>

        <div className="ml-auto flex items-center gap-4 text-sm font-medium md:ml-0">
          <span aria-disabled="true" className="text-graphite/60" title="Accounts arrive in the next step">
            Log in
          </span>
          <span aria-disabled="true" className="flex items-center gap-2" title="Cart arrives with accounts">
            Cart
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-graphite px-1 text-[11px] font-bold text-chalk">0</span>
          </span>
        </div>
      </div>
    </header>
  );
}
