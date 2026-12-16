// Product photo, or a branded placeholder when the product has no photo yet.
export default function ProductImage({
  src,
  alt,
  className = "",
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  if (src) {
    // Plain img: photos are local files or admin-provided links of unknown size.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={`h-full w-full object-cover ${className}`} loading="lazy" />;
  }
  return (
    <div
      role="img"
      aria-label={`${alt} (photo coming soon)`}
      className={`flex h-full w-full items-center justify-center bg-bone ${className}`}
    >
      <span className="px-4 text-center font-display text-3xl font-black uppercase leading-none text-graphite/15">
        {alt}
      </span>
    </div>
  );
}
