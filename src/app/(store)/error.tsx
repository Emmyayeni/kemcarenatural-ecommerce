"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Leaf, RotateCcw, ArrowRight } from "lucide-react";

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Storefront error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory px-4 py-20 text-center">
      <div className="mx-auto max-w-md space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-forest/15 bg-sage/70 text-forest">
          <Leaf className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            Something Went Wrong
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal font-heading">
            We hit a temporary pause.
          </h1>
          <p className="text-sm leading-relaxed text-muted-grey">
            We couldn&apos;t load this page right now. Please try refreshing or
            return to the storefront.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-deep-forest"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-light-border bg-white px-6 py-3 text-xs font-semibold text-charcoal transition-colors hover:bg-sage/50 hover:text-forest"
          >
            <span>Return Home</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
