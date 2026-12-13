export default function ProfileLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 space-y-8 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6">
          <div className="space-y-2">
            <div className="h-3 w-28 rounded bg-sage/60" />
            <div className="h-8 w-56 rounded bg-sage/40" />
            <div className="h-3 w-40 rounded bg-sage/40" />
          </div>
          <div className="h-9 w-24 rounded-full bg-sage/40" />
        </div>

        <div className="flex items-center gap-2 overflow-hidden pb-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-9 w-32 shrink-0 rounded-full bg-white border border-light-border"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl border border-light-border bg-white p-6"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
