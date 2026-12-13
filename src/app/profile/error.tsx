"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Leaf, RotateCcw, LogIn } from "lucide-react";

export default function ProfileError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Profile error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-20 text-center">
      <div className="mx-auto max-w-md space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-forest/15 bg-sage/70 text-forest">
          <Leaf className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            Account Access
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal font-heading">
            We couldn&apos;t load your profile.
          </h1>
          <p className="text-sm leading-relaxed text-muted-grey">
            Your session may have expired. Try refreshing or sign in again to
            continue.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/login?callbackUrl=%2Fprofile"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-deep-forest"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign in</span>
          </Link>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full border border-light-border bg-white px-6 py-3 text-xs font-semibold text-charcoal transition-colors hover:bg-sage/50 hover:text-forest"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
