export default function SiteFooter() {
  return (
    <footer className="border-t border-steel bg-coal">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-chalk/60 sm:flex-row sm:justify-between">
        <p>
          <span className="font-display uppercase text-chalk">FitLocker</span> is a demo store for
          the LEAP AI Residency. Payments are simulated; no real money is taken.
        </p>
        <a
          href="https://github.com/PankajBhardwajSoft/FitLocker"
          className="underline-offset-4 hover:text-lime hover:underline"
        >
          Source on GitHub
        </a>
      </div>
    </footer>
  );
}
