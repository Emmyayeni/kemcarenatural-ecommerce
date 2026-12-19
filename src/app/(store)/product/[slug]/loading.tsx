export default function ProductDetailLoading() {
  return (
    <div className="bg-ivory">
      <div className="mx-auto max-w-[1380px] px-4 pb-16 sm:px-6 sm:pb-24 lg:px-10">
        {/* Breadcrumb skeleton */}
        <div className="py-5 sm:py-6">
          <div className="h-3 w-52 animate-pulse rounded-full bg-sage/70" />
        </div>

        {/* Hero split skeleton */}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-3 lg:col-span-6 xl:col-span-7">
            <div className="aspect-square w-full animate-pulse rounded-2xl bg-sage/55" />
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5 sm:gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-xl bg-sage/45"
                />
              ))}
            </div>
          </div>

          <div className="space-y-6 rounded-2xl border border-light-border/50 bg-white p-6 shadow-2xs sm:p-8 lg:col-span-6 xl:col-span-5">
            <div className="h-6 w-28 animate-pulse rounded-full bg-sage/65" />
            <div className="space-y-2.5">
              <div className="h-9 w-4/5 animate-pulse rounded-xl bg-sage/70" />
              <div className="h-9 w-2/3 animate-pulse rounded-xl bg-sage/55" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full animate-pulse rounded-full bg-sage/50" />
              <div className="h-4 w-5/6 animate-pulse rounded-full bg-sage/45" />
            </div>
            <div className="h-px w-full bg-light-border/75" />
            <div className="h-10 w-36 animate-pulse rounded-xl bg-sage/70" />
            <div className="flex gap-2.5">
              <div className="h-12 w-28 animate-pulse rounded-full bg-sage/50" />
              <div className="h-12 flex-1 animate-pulse rounded-full bg-sage/70" />
              <div className="h-12 w-12 animate-pulse rounded-full bg-sage/50" />
            </div>
            <div className="h-16 w-full animate-pulse rounded-2xl bg-sage/40" />
          </div>
        </div>
      </div>
    </div>
  );
}
