export default function ShopLoading() {
  return (
    <div className="min-h-full bg-ivory">
      {/* Header skeleton */}
      <section className="border-b border-light-border/70 bg-white">
        <div className="mx-auto max-w-[1380px] px-4 py-7 sm:px-6 sm:py-10 lg:px-10">
          <div className="mb-4 h-3 w-24 animate-pulse rounded-full bg-sage/70" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2.5">
              <div className="h-3 w-32 animate-pulse rounded-full bg-sage/60" />
              <div className="h-9 w-64 animate-pulse rounded-xl bg-sage/70 sm:h-11 sm:w-80" />
              <div className="h-4 w-72 animate-pulse rounded-full bg-sage/50 sm:w-96" />
            </div>
            <div className="h-7 w-28 animate-pulse rounded-full bg-sage/60" />
          </div>
        </div>
      </section>

      {/* Toolbar & Grid skeleton */}
      <section className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <div className="h-14 w-full animate-pulse rounded-2xl border border-light-border/60 bg-white/80" />

        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-light-border/70 bg-white"
            >
              <div className="aspect-square w-full animate-pulse bg-sage/50" />
              <div className="space-y-2.5 p-3.5 sm:p-4">
                <div className="h-2.5 w-16 animate-pulse rounded-full bg-sage/60" />
                <div className="h-4 w-4/5 animate-pulse rounded-full bg-sage/70" />
                <div className="h-4 w-20 animate-pulse rounded-full bg-sage/60" />
                <div className="mt-2 h-9 w-full animate-pulse rounded-full bg-sage/55" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
