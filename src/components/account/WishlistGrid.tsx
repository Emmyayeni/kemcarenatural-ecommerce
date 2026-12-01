"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Trash2, Leaf } from "lucide-react";
import { useWishlist } from "@/lib/cart/WishlistContext";
import { useCart } from "@/lib/cart/CartContext";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function WishlistGrid() {
  const { items, removeFromWishlist } = useWishlist();
  const { addItem } = useCart();

  if (items.length === 0) {
    return (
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
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.productId}
          className="flex flex-col overflow-hidden rounded-2xl border border-light-border bg-white shadow-2xs"
        >
          <Link
            href={`/product/${item.slug}`}
            className="relative aspect-[4/3] w-full overflow-hidden bg-sage/30"
          >
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-forest/40">
                <Leaf className="h-10 w-10" />
              </div>
            )}
          </Link>

          <div className="flex flex-1 flex-col p-4 space-y-3">
            <div className="flex-1">
              {item.categoryName && (
                <p className="text-[10px] font-semibold uppercase tracking-wider text-forest">
                  {item.categoryName}
                </p>
              )}
              <Link href={`/product/${item.slug}`}>
                <h3 className="mt-0.5 text-sm font-bold text-charcoal font-heading hover:text-forest line-clamp-2">
                  {item.name}
                </h3>
              </Link>
              <p className="mt-1 text-sm font-bold text-charcoal">
                {formatPrice(item.price)}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-light-border">
              <Button
                size="sm"
                className="flex-1 gap-1.5 text-xs"
                onClick={() => {
                  addItem({
                    productId: item.productId,
                    name: item.name,
                    slug: item.slug,
                    price: item.price,
                    imageUrl: item.imageUrl,
                    availableStock: item.availableStock,
                  });
                  removeFromWishlist(item.productId);
                }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Move to Cart
              </Button>
              <button
                type="button"
                onClick={() => removeFromWishlist(item.productId)}
                aria-label="Remove from wishlist"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-light-border text-muted-grey hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
