export function ProductDetailSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
      <div className="aspect-[4/5] animate-pulse rounded-3xl bg-neutral-200" />
      <div className="space-y-4">
        <div className="h-4 w-24 animate-pulse rounded bg-neutral-200" />
        <div className="h-8 w-2/3 animate-pulse rounded bg-neutral-200" />
        <div className="h-6 w-32 animate-pulse rounded bg-neutral-200" />
        <div className="h-24 w-full animate-pulse rounded bg-neutral-200" />
      </div>
    </div>
  );
}
