"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart/CartContext";
import { useWishlist } from "@/lib/cart/WishlistContext";
import { Button } from "@/components/ui/button";
import { Minus, Plus, ShoppingBag, Check, ShieldCheck, Truck, Heart } from "lucide-react";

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

  const wishlisted = isInWishlist(productId);

  const activeVariantObj = variants.find((v) => v.id === selectedVariant);
  const activePrice = activeVariantObj?.priceOverride ?? salePrice ?? basePrice;
  const hasDiscount = salePrice && salePrice < basePrice;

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
    <div className="space-y-6">
      {/* Price Header */}
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-bold text-charcoal font-heading">
          {formatPrice(activePrice)}
        </span>
        {hasDiscount && (
          <span className="text-base text-charcoal/45 line-through">
            {formatPrice(basePrice)}
          </span>
        )}
      </div>

      {/* Stock badge */}
      <div>
        {stock > 5 ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            In stock & ready to ship across Nigeria
          </span>
        ) : stock > 0 ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Only {stock} units left in stock
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Currently out of stock
          </span>
        )}
      </div>

      {/* Variant Selector */}
      {variants.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-charcoal/70">
            Package Size / Option
          </label>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVariant(v.id)}
                className={`rounded-lg border px-4 py-2 text-xs font-medium transition-all ${
                  selectedVariant === v.id
                    ? "border-forest bg-sage/60 text-forest font-semibold"
                    : "border-black/15 bg-white text-charcoal/80 hover:border-black/30"
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity & CTA */}
      <div className="flex items-center gap-4 pt-2">
        <div className="flex items-center rounded-lg border border-black/15 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1 || stock <= 0}
            className="p-3 text-charcoal/60 hover:text-charcoal disabled:opacity-30"
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center text-sm font-semibold text-charcoal">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            disabled={quantity >= stock || stock <= 0}
            className="p-3 text-charcoal/60 hover:text-charcoal disabled:opacity-30"
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <motion.div
          className="flex-1"
          whileTap={stock <= 0 ? undefined : { scale: 0.97 }}
          transition={{ type: "spring", stiffness: 500, damping: 25 }}
        >
          <Button
            size="lg"
            onClick={handleAddToCart}
            disabled={stock <= 0}
            className="w-full gap-2 overflow-hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              {added ? (
                <motion.span
                  key="added"
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center gap-2"
                >
                  <motion.span
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 550, damping: 18 }}
                  >
                    <Check className="h-4 w-4" />
                  </motion.span>
                  <span>Added to Cart</span>
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ y: -12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 12, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex items-center gap-2"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Cart</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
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
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
            wishlisted
              ? "border-red-200 bg-red-50 text-red-500"
              : "border-light-border bg-white text-charcoal/70 hover:border-forest/30 hover:text-forest"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-red-500" : ""}`} />
        </motion.button>
      </div>

      {/* Trust & Guarantee Notes */}
      <div className="space-y-3 rounded-xl border border-black/8 bg-cream/50 p-4 text-xs text-charcoal/75">
        <div className="flex items-center gap-2.5">
          <Truck className="h-4 w-4 text-forest shrink-0" />
          <span>Doorstep dispatch in Abuja (1–2 days) & Nationwide (3–5 days).</span>
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-forest shrink-0" />
          <span>100% authentic botanical batch verification guarantee.</span>
        </div>
      </div>
    </div>
  );
}
