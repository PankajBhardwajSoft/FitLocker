export default function SiteFooter() {
  return (
    <footer className="bg-graphite text-chalk">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 lg:grid-cols-12 lg:px-8">
        <p className="font-display text-5xl font-black uppercase leading-none lg:col-span-6">
          Train at home.
          <br />
          <span className="text-signal">Built to last.</span>
        </p>
        <div className="space-y-2 text-sm text-chalk/60 lg:col-span-4 lg:col-start-9">
          <p>FitLocker is a demo store built for the LEAP AI Residency. Payments are simulated; no real money is taken.</p>
          <a href="https://github.com/PankajBhardwajSoft/FitLocker" className="inline-block text-chalk underline underline-offset-4 hover:text-signal">
            Source on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
