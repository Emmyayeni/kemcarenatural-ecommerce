import { requireAuth } from "@/lib/permissions";
import { Heart } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function CustomerWishlistPage() {
  await requireAuth("/account/wishlist");

  return (
    <div className="space-y-6">
      <div className="border-b border-light-border pb-4">
        <h2 className="text-xl font-bold text-charcoal font-heading">
          Saved Wishlist
        </h2>
        <p className="text-xs text-muted-grey">
          Products you have earmarked for upcoming wellness routines.
        </p>
      </div>

      <div className="rounded-2xl border border-dashed border-light-border bg-white p-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-forest mx-auto mb-3">
          <Heart className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-charcoal font-heading">
          Your wishlist is empty
        </h3>
        <p className="mt-1 text-xs text-muted-grey max-w-sm mx-auto">
          Tap the heart on any product card in the apothecary to save it here for
          easy access.
        </p>
        <Link href="/shop" className="mt-5 inline-block">
          <Button size="sm">Explore Collections</Button>
        </Link>
      </div>
    </div>
  );
}
