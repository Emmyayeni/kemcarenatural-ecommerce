"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart/CartContext";
import { useWishlist } from "@/lib/cart/WishlistContext";
import { Button } from "@/components/ui/button";
import {
  Minus,
  Plus,
  ShoppingBag,
  Check,
  Heart,
  Leaf,
  Truck,
  ShieldCheck,
} from "lucide-react";

interface ProductPurchaseSectionProps {
  productId: string;
  name: string;
  slug: string;
  basePrice: number;
  salePrice?: number | null;
  imageUrl?: string;
  stock: number;
  variants?: Array<{
    id: string;
    name: string;
    sku: string;
    priceOverride?: number | null;
  }>;
}

export function ProductPurchaseSection({
  productId,
  name,
  slug,
  basePrice,
  salePrice,
  imageUrl,
  stock,
  variants = [],
}: ProductPurchaseSectionProps) {
  const { addItem } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [selectedVariant, setSelectedVariant] = useState<string | null>(
    variants[0]?.id || null
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);

  const wishlisted = isInWishlist(productId);

  const activeVariantObj = variants.find((v) => v.id === selectedVariant);
  const activePrice = activeVariantObj?.priceOverride ?? salePrice ?? basePrice;
  const hasDiscount = Boolean(
    salePrice && salePrice < basePrice && !activeVariantObj?.priceOverride
  );
  const discountPercent = hasDiscount
    ? Math.round(((basePrice - (salePrice ?? basePrice)) / basePrice) * 100)
    : 0;

  useEffect(() => {
    const target = ctaRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const rect = entry.boundingClientRect;
        // Show sticky mobile bar only after the main CTA scrolls above the viewport
        setShowStickyBar(!entry.isIntersecting && rect.bottom < 0);
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const handleAddToCart = () => {
    if (stock <= 0) return;

    addItem(
      {
        productId,
        variantId: selectedVariant,
        name: activeVariantObj ? `${name} (${activeVariantObj.name})` : name,
        slug,
        price: activePrice,
        imageUrl,
        availableStock: stock,
      },
      quantity
    );

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Price & Stock */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl font-bold tracking-tight text-forest sm:text-4xl font-heading">
              {formatPrice(activePrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-sm text-muted-grey line-through">
                  {formatPrice(basePrice)}
                </span>
                <span className="rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                  Save {discountPercent}%
                </span>
              </>
            )}
          </div>

          <div>
            {stock > 5 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/75 px-3 py-1 text-[11px] font-semibold text-forest">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                In stock
              </span>
            ) : stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Only {stock} left
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-700">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                Out of stock
              </span>
            )}
          </div>
        </div>

        {/* Variants */}
        {variants.length > 0 && (
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal/70">
              Select Option
            </label>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariant(v.id)}
                  aria-pressed={selectedVariant === v.id}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                    selectedVariant === v.id
                      ? "border-forest bg-forest text-white shadow-xs"
                      : "border-light-border bg-white text-charcoal/80 hover:border-forest/35 hover:text-forest"
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity + Add to Cart + Wishlist */}
        <div ref={ctaRef} className="flex items-center gap-2.5 pt-1">
          <div className="flex h-12 items-center rounded-full border border-light-border bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || stock <= 0}
              className="px-3.5 py-3 text-charcoal/70 transition-colors hover:text-forest disabled:opacity-30"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 text-center text-sm font-semibold text-charcoal">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
              disabled={quantity >= stock || stock <= 0}
              className="px-3.5 py-3 text-charcoal/70 transition-colors hover:text-forest disabled:opacity-30"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1">
            <Button
              size="lg"
              onClick={handleAddToCart}
              disabled={stock <= 0}
              className="h-12 w-full gap-2 rounded-full bg-forest text-sm font-semibold text-white shadow-xs transition-all hover:bg-deep-forest"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to cart
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Add to cart
                </>
              )}
            </Button>
          </div>

          <button
            type="button"
            onClick={() =>
              toggleWishlist({
                productId,
                name,
                slug,
                price: activePrice,
                imageUrl,
                availableStock: stock,
              })
            }
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            title={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-all ${
              wishlisted
                ? "border-red-200 bg-red-50 text-red-500"
                : "border-light-border bg-white text-charcoal/70 hover:border-forest/30 hover:text-forest"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-red-500" : ""}`} />
          </button>
        </div>

        {/* Mini Trust Strip */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-ivory/80 p-3.5 text-center">
          <div className="flex flex-col items-center gap-1">
            <Leaf className="h-4 w-4 text-forest" />
            <span className="text-[10px] font-medium text-charcoal/80 leading-tight">
              Pure Natural
            </span>
          </div>
          <div className="flex flex-col items-center gap-1 border-x border-light-border/75 px-1">
            <Truck className="h-4 w-4 text-forest" />
            <span className="text-[10px] font-medium text-charcoal/80 leading-tight">
              Fast Delivery
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <ShieldCheck className="h-4 w-4 text-forest" />
            <span className="text-[10px] font-medium text-charcoal/80 leading-tight">
              Quality Assured
            </span>
          </div>
        </div>

        <p className="text-xs text-muted-grey">
          Free guidance available on every order. View our{" "}
          <Link
            href="/shipping-policy"
            className="font-medium text-forest underline underline-offset-4 transition-colors hover:text-deep-forest"
          >
            shipping policy
          </Link>
          .
        </p>
      </div>

      {/* Sticky Mobile Add-to-Cart Bar */}
      {showStickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-light-border bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(23,61,42,0.08)] backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-charcoal">{name}</p>
              <p className="text-sm font-bold text-forest">
                {formatPrice(activePrice * quantity)}
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={stock <= 0}
              className="h-10 shrink-0 gap-1.5 rounded-full bg-forest px-5 text-xs font-semibold text-white shadow-none hover:bg-deep-forest"
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : stock <= 0 ? (
                "Out of stock"
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Add to cart
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
