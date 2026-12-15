import Link from "next/link";

// Search, Log in and Cart are placeholders until steps 5, 6 and 8 wire them up.
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-steel bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="font-display text-2xl font-bold uppercase tracking-wide">
          Fit<span className="text-lime">Locker</span>
        </Link>

        <div className="hidden flex-1 sm:block">
          <input
            type="search"
            disabled
            placeholder="Search dumbbells, mats, bands…"
            title="Search arrives with the product catalogue"
            className="w-full max-w-md rounded-full border border-steel bg-coal px-4 py-2 text-sm placeholder:text-chalk/40 disabled:cursor-not-allowed"
          />
        </div>

        <nav className="ml-auto flex items-center gap-2 text-sm">
          <span
            aria-disabled="true"
            className="rounded-full px-3 py-2 text-chalk/60"
            title="Accounts arrive in the next step"
          >
            Log in
          </span>
          <span
            aria-disabled="true"
            className="flex items-center gap-2 rounded-full border border-steel px-3 py-2"
            title="Cart arrives with accounts"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
              <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="17" cy="20" r="1" />
            </svg>
            Cart
            <span className="rounded-full bg-lime px-1.5 text-xs font-bold text-ink">0</span>
          </span>
        </nav>
      </div>
    </header>
  );
}
