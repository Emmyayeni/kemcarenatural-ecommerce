import { requireAuth } from "@/lib/permissions";
import { WishlistGrid } from "@/components/account/WishlistGrid";

export const instant = false;

export default async function CustomerWishlistPage() {
  await requireAuth("/profile/wishlist");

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

      <WishlistGrid />
    </div>
  );
}
