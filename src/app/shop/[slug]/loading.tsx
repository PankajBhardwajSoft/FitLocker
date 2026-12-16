export default function Loading() {
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 lg:grid-cols-12 lg:px-8" aria-busy="true" aria-label="Loading product">
      <div className="aspect-square animate-pulse bg-bone lg:col-span-7" />
      <div className="space-y-4 lg:col-span-5">
        <div className="h-16 w-4/5 animate-pulse bg-bone" />
        <div className="h-24 animate-pulse bg-bone" />
      </div>
    </div>
  );
}
