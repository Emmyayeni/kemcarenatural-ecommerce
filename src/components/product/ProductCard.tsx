"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart/CartContext";
import { Plus, Check, Leaf, Star } from "lucide-react";
import { useState } from "react";

export interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  categoryName?: string;
  basePrice: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  isAvailable?: boolean;
  stock?: number;
}

export function ProductCard({
  id,
  name,
  slug,
  categoryName,
  basePrice,
  salePrice,
  imageUrl,
  isAvailable = true,
  stock = 10,
}: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const priceToUse = salePrice ?? basePrice;
  const hasDiscount = salePrice && salePrice < basePrice;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAvailable || stock <= 0) return;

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
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-light-border bg-white transition-all duration-300 hover:border-forest/35 hover:shadow-sm">
      {/* Product Image */}
      <Link
        href={`/product/${slug}`}
        className="relative aspect-square w-full overflow-hidden bg-sage/30"
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-sage/40 text-forest/40">
            <Leaf className="h-12 w-12" />
          </div>
        )}

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-forest px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-2xs">
            Special Offer
          </span>
        )}

        {!isAvailable || stock <= 0 ? (
          <span className="absolute right-3 top-3 rounded-full bg-charcoal/85 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
            Sold Out
          </span>
        ) : stock <= 5 ? (
          <span className="absolute right-3 top-3 rounded-full bg-amber-700/90 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
            Low Stock ({stock})
          </span>
        ) : null}
      </Link>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between">
          {categoryName ? (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-forest">
              {categoryName}
            </p>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1 text-[11px] font-medium text-amber-600">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span>5.0</span>
          </div>
        </div>

        <Link href={`/product/${slug}`} className="mt-1.5">
          <h3 className="text-sm sm:text-base font-bold text-charcoal font-heading group-hover:text-forest transition-colors line-clamp-1">
            {name}
          </h3>
        </Link>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-light-border/60">
          <div className="flex items-baseline gap-2">
            <span className="text-base sm:text-lg font-bold text-charcoal font-heading">
              {formatPrice(priceToUse)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-grey line-through">
                {formatPrice(basePrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!isAvailable || stock <= 0}
            aria-label={`Add ${name} to cart`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white transition-all hover:bg-deep-forest hover:scale-105 active:scale-95 disabled:bg-black/15 disabled:cursor-not-allowed shadow-2xs"
          >
            {justAdded ? (
              <Check className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
