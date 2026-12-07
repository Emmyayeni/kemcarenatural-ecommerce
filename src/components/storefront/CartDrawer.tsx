"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/lib/cart/CartContext";
import { formatPrice } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD_KOBO = 3500000; // ₦35,000 (matches checkout)

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, subtotal, totalItems } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const drawer = (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="relative z-10 flex h-dvh w-full max-w-md shrink-0 flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-light-border bg-white px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-forest" />
                <h2 className="text-base font-bold text-charcoal font-heading">
                  Your Cart ({totalItems})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-grey hover:bg-ivory hover:text-charcoal transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {items.length > 0 && (
              <div className="border-b border-light-border bg-sage px-6 py-3">
                {subtotal >= FREE_SHIPPING_THRESHOLD_KOBO ? (
                  <p className="flex items-center gap-2 text-xs font-medium text-forest">
                    <Truck className="h-3.5 w-3.5 shrink-0" />
                    <span>You&apos;ve unlocked free nationwide delivery!</span>
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2 text-xs text-charcoal/80">
                      <Truck className="h-3.5 w-3.5 text-forest shrink-0" />
                      <span>
                        Add{" "}
                        <strong className="text-forest">
                          {formatPrice(FREE_SHIPPING_THRESHOLD_KOBO - subtotal)}
                        </strong>{" "}
                        more for free nationwide delivery
                      </span>
                    </p>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-light-border">
                      <div
                        className="h-full rounded-full bg-forest transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((subtotal / FREE_SHIPPING_THRESHOLD_KOBO) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sage text-forest">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-charcoal font-heading">
                      Your cart is empty
                    </p>
                    <p className="text-xs text-muted-grey max-w-xs">
                      Discover our pure Nigerian botanical teas, moringa powders,
                      and cold-pressed oils.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white hover:bg-deep-forest transition-colors"
                  >
                    <span>Explore Formulations</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId || "base"}`}
                    className="flex gap-3.5 rounded-2xl border border-light-border bg-white p-3.5"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={onClose}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sage/30 border border-light-border"
                    >
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-forest/40">
                          <ShoppingBag className="h-5 w-5" />
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={onClose}
                          className="text-xs sm:text-sm font-semibold text-charcoal hover:text-forest transition-colors line-clamp-2 font-heading"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variantId)}
                          aria-label={`Remove ${item.name}`}
                          className="text-muted-grey hover:text-red-600 transition-colors p-0.5 shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-full border border-light-border bg-ivory/70">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity - 1,
                                item.variantId
                              )
                            }
                            aria-label="Decrease quantity"
                            className="p-1.5 text-charcoal/70 hover:text-forest"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold text-charcoal">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.quantity + 1,
                                item.variantId
                              )
                            }
                            disabled={item.quantity >= item.availableStock}
                            aria-label="Increase quantity"
                            className="p-1.5 text-charcoal/70 hover:text-forest disabled:opacity-30"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-charcoal">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-light-border bg-white px-6 py-5 space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-muted-grey">
                    Subtotal
                  </span>
                  <span className="text-lg font-bold text-charcoal font-heading">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={onClose}
                    className="flex items-center justify-center rounded-full border border-light-border bg-white px-4 py-2.5 text-xs font-semibold text-charcoal hover:bg-sage/50 transition-colors"
                  >
                    View Cart
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={onClose}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-xs font-semibold text-white hover:bg-deep-forest transition-colors shadow-2xs"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-grey">
                  <ShieldCheck className="h-3.5 w-3.5 text-forest" />
                  <span>Encrypted checkout via Paystack &amp; OPay</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return typeof document === "undefined"
    ? null
    : createPortal(drawer, document.body);
}
