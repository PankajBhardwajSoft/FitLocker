// Shown instantly while the product list loads from the database.
export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8" aria-busy="true" aria-label="Loading products">
      <div className="h-24 w-2/3 animate-pulse bg-bone" />
      <ul className="mt-16 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i}>
            <div className="aspect-[4/5] animate-pulse bg-bone" />
            <div className="mt-3 h-4 w-3/4 animate-pulse bg-bone" />
          </li>
        ))}
      </ul>
    </div>
  );
}
