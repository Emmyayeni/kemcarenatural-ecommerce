"use client";

import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart/CartContext";
import { useWishlist } from "@/lib/cart/WishlistContext";
import { ShoppingBag, Check, Leaf, Heart, Star } from "lucide-react";
import { useState } from "react";

export interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  categoryName?: string;
  basePrice: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  secondaryImageUrl?: string | null;
  isAvailable?: boolean;
  stock?: number;
  rating?: number | null;
  reviewCount?: number | null;
}

export function ProductCard({
  id,
  name,
  slug,
  categoryName,
  basePrice,
  salePrice,
  imageUrl,
  secondaryImageUrl,
  isAvailable = true,
  stock = 10,
  rating,
  reviewCount,
}: ProductCardProps) {
  const { addItem } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isInWishlist(id);
  const priceToUse = salePrice ?? basePrice;
  const hasDiscount = Boolean(salePrice && salePrice < basePrice);
  const discountPercent = hasDiscount
    ? Math.round(((basePrice - (salePrice ?? basePrice)) / basePrice) * 100)
    : 0;
  const outOfStock = !isAvailable || stock <= 0;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist({
      productId: id,
      name,
      slug,
      price: priceToUse,
      imageUrl: imageUrl ?? undefined,
      categoryName,
      availableStock: stock,
    });
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (outOfStock) return;

    addItem({
      productId: id,
      name,
      slug,
      price: priceToUse,
      imageUrl: imageUrl ?? undefined,
      availableStock: stock,
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-light-border/50 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-forest/20 hover:shadow-lg hover:shadow-forest/5">
      {/* Product Image Stage */}
      <div className="relative aspect-square overflow-hidden bg-white">
        <Link
          href={`/product/${slug}`}
          className="absolute inset-0"
          aria-label={`View ${name}`}
        >
          {imageUrl ? (
            <>
              <Image
                src={imageUrl}
                alt={name}
                fill
                loading="lazy"
                sizes="(max-width: 639px) 94vw, (max-width: 1023px) 45vw, (max-width: 1500px) 30vw, 480px"
                className={`object-contain object-center transition-all duration-500 ${
                  secondaryImageUrl
                    ? "group-hover:scale-[1.025] group-hover:opacity-0"
                    : "group-hover:scale-105"
                }`}
              />
              {secondaryImageUrl && (
                <Image
                  src={secondaryImageUrl}
                  alt={`${name} alternate view`}
                  fill
                  loading="lazy"
                  sizes="(max-width: 639px) 94vw, (max-width: 1023px) 45vw, (max-width: 1500px) 30vw, 480px"
                  className="object-contain object-center opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-sage/50 text-forest/35">
              <Leaf className="h-12 w-12" />
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="rounded-full bg-forest px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white shadow-xs">
              -{discountPercent}%
            </span>
          )}
        </div>

        {outOfStock && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
            <span className="rounded-full bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-charcoal/80 shadow-xs backdrop-blur-xs">
              Sold out
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          aria-pressed={wishlisted}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-xs backdrop-blur-xs transition-all hover:scale-105 hover:bg-white"
        >
          <Heart
            className={`h-3.5 w-3.5 transition-colors ${
              wishlisted ? "fill-red-500 text-red-500" : "text-charcoal/70"
            }`}
          />
        </button>
      </div>

      {/* Product Info */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3.5 p-3.5 sm:p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            {categoryName ? (
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-forest/75">
                {categoryName}
              </p>
            ) : (
              <span />
            )}

            {typeof rating === "number" && rating > 0 && (
              <div className="flex shrink-0 items-center gap-1 text-[11px] text-muted-grey">
                <Star className="h-3 w-3 fill-gold text-gold" />
                <span className="font-semibold text-charcoal">
                  {rating.toFixed(1)}
                </span>
                {reviewCount ? <span>({reviewCount})</span> : null}
              </div>
            )}
          </div>

          <Link href={`/product/${slug}`} className="block">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-charcoal transition-colors group-hover:text-forest sm:text-[15px] font-heading">
              {name}
            </h3>
          </Link>

          <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
            <span className="text-sm font-bold tracking-tight text-forest sm:text-base">
              {formatPrice(priceToUse)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] text-muted-grey line-through">
                {formatPrice(basePrice)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={outOfStock}
          aria-label={`Add ${name} to cart`}
          className={`flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-[11px] font-semibold transition-all duration-200 sm:text-xs ${
            justAdded
              ? "bg-forest text-white shadow-xs"
              : outOfStock
              ? "cursor-not-allowed bg-sage/40 text-muted-grey"
              : "bg-sage/65 text-forest hover:bg-forest hover:text-white"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Added</span>
            </>
          ) : outOfStock ? (
            <span>Out of stock</span>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Add to cart</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
