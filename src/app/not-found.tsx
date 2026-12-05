import Link from "next/link";
import { Leaf, ArrowRight, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-ivory px-4 py-20 text-center">
      <div className="mx-auto max-w-md space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-forest/15 bg-sage/70 text-forest">
          <Leaf className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
            Page Not Found &bull; 404
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-charcoal font-heading">
            This path has wandered off the trail.
          </h1>
          <p className="text-sm leading-relaxed text-muted-grey">
            The botanical page or formulation you&apos;re looking for may have
            been moved, harvested out of season, or doesn&apos;t exist.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-deep-forest"
          >
            <span>Return Home</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-light-border bg-white px-6 py-3 text-xs font-semibold text-charcoal transition-colors hover:bg-sage/50 hover:text-forest"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Browse Shop</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
