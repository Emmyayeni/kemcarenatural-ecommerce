"use client";

import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart/CartContext";
import { useWishlist } from "@/lib/cart/WishlistContext";
import { ShoppingBag, Check, Leaf, Heart, Star } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-light-border bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-forest/25 hover:shadow-lg hover:shadow-charcoal/5">
      {/* Product Image Stage */}
      <Link
        href={`/product/${slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-ivory"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-sage/50 text-forest/40">
            <Leaf className="h-12 w-12" />
          </div>
        )}

        {hasDiscount && (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-gold px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-2xs">
            Special Offer
          </span>
        )}

        {outOfStock && (
          <span className="absolute left-3.5 bottom-3.5 rounded-full bg-charcoal/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
            Sold Out
          </span>
        )}

        <motion.button
          type="button"
          onClick={handleWishlist}
          whileTap={{ scale: 0.85 }}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-2xs backdrop-blur-md transition-colors hover:bg-white"
        >
          <motion.div
            key={wishlisted ? "wish-on" : "wish-off"}
            initial={{ scale: 0.75 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                wishlisted ? "fill-red-500 text-red-500" : "text-charcoal/65"
              }`}
            />
          </motion.div>
        </motion.button>
      </Link>

      {/* Product Info */}
      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-1.5">
          {categoryName && (
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">
              {categoryName}
            </p>
          )}

          <Link href={`/product/${slug}`} className="block">
            <h3 className="text-sm sm:text-[15px] font-semibold text-charcoal group-hover:text-forest transition-colors line-clamp-2 font-heading leading-snug">
              {name}
            </h3>
          </Link>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-charcoal tracking-tight">
                {formatPrice(priceToUse)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-muted-grey line-through">
                  {formatPrice(basePrice)}
                </span>
              )}
            </div>

            {typeof rating === "number" && rating > 0 && (
              <div className="flex items-center gap-1 text-[11px] text-muted-grey">
                <Star className="h-3 w-3 fill-gold text-gold" />
                <span className="font-semibold text-charcoal">
                  {rating.toFixed(1)}
                </span>
                {reviewCount ? <span>({reviewCount})</span> : null}
              </div>
            )}
          </div>
        </div>

        <motion.button
          type="button"
          onClick={handleQuickAdd}
          disabled={outOfStock}
          whileTap={outOfStock ? undefined : { scale: 0.96 }}
          transition={{ type: "spring", stiffness: 500, damping: 25 }}
          aria-label={`Add ${name} to cart`}
          className={`relative flex w-full items-center justify-center overflow-hidden rounded-full py-2.5 px-4 text-xs font-semibold transition-colors duration-200 ${
            justAdded
              ? "bg-forest text-white shadow-sm shadow-forest/20"
              : outOfStock
              ? "cursor-not-allowed bg-sage/50 text-muted-grey"
              : "bg-sage text-forest hover:bg-forest hover:text-white"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {justAdded ? (
              <motion.span
                key="added"
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="inline-flex items-center gap-2"
              >
                <motion.span
                  initial={{ scale: 0.4, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 550, damping: 20 }}
                >
                  <Check className="h-3.5 w-3.5" />
                </motion.span>
                <span>Added to Cart</span>
              </motion.span>
            ) : outOfStock ? (
              <span key="out">Out of Stock</span>
            ) : (
              <motion.span
                key="add"
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 12, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="inline-flex items-center gap-2"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to Cart</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
