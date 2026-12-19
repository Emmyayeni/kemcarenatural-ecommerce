"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart/CartContext";
import { formatPrice } from "@/lib/utils";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

const FREE_SHIPPING_THRESHOLD_KOBO = 3500000; // ₦35,000

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, subtotal, totalItems } =
    useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage text-forest mb-4">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl font-heading">
          Your shopping cart is empty
        </h1>
        <p className="mt-2 text-sm text-charcoal/65">
          Explore our collection of pure Nigerian botanicals, herbal teas, and
          nourishing body balms.
        </p>
        <div className="mt-8">
          <Link href="/shop">
            <Button size="lg" className="gap-2">
              Explore the Collection
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <div className="flex items-center justify-between border-b border-black/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-charcoal font-heading">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-charcoal/65">
            {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-charcoal/60 hover:text-red-700 transition-colors"
        >
          Clear all items
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Cart Item List */}
        <div className="lg:col-span-8 space-y-6">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variantId || "base"}`}
              className="flex gap-4 rounded-xl border border-black/8 bg-white p-4 sm:p-5 transition-all hover:border-black/15"
            >
              {/* Product Thumbnail */}
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-sage/30 border border-light-border">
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
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-2">
                  <div>
                    <Link
                      href={`/product/${item.slug}`}
                      className="text-base font-semibold text-charcoal hover:text-forest transition-colors font-heading"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-charcoal/50">
                      Unit: {formatPrice(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variantId)}
                    aria-label={`Remove ${item.name}`}
                    className="text-charcoal/40 hover:text-red-600 transition-colors p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-lg border border-black/15 bg-cream/30">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity - 1,
                          item.variantId
                        )
                      }
                      className="p-1.5 text-charcoal/60 hover:text-charcoal"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold text-charcoal">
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
                      className="p-1.5 text-charcoal/60 hover:text-charcoal disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="text-base font-bold text-charcoal font-heading">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Link
              href="/shop"
              className="text-xs font-medium text-forest hover:underline"
            >
              ← Continue browsing collection
            </Link>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-black/10 bg-white p-6 shadow-xs space-y-6">
            <h2 className="text-lg font-bold text-charcoal font-heading border-b border-black/10 pb-4">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm text-charcoal/75">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-charcoal">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Delivery</span>
                <span className="text-xs text-charcoal/50">
                  {subtotal >= FREE_SHIPPING_THRESHOLD_KOBO
                    ? "Free nationwide"
                    : "Calculated at checkout"}
                </span>
              </div>
            </div>

            {subtotal < FREE_SHIPPING_THRESHOLD_KOBO && (
              <div className="rounded-xl bg-sage/40 p-3 space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs text-charcoal/80">
                  <Truck className="h-3.5 w-3.5 text-forest shrink-0" />
                  <span>
                    Add{" "}
                    <strong className="text-forest">
                      {formatPrice(FREE_SHIPPING_THRESHOLD_KOBO - subtotal)}
                    </strong>{" "}
                    for free nationwide delivery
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

            <div className="border-t border-black/10 pt-4 flex justify-between items-baseline">
              <span className="text-base font-bold text-charcoal">Total</span>
              <span className="text-2xl font-bold text-charcoal font-heading">
                {formatPrice(subtotal)}
              </span>
            </div>

            <Link href="/checkout" className="block w-full">
              <Button size="lg" className="w-full gap-2">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>

            <div className="flex items-center gap-2 rounded-lg bg-sage/40 p-3 text-xs text-deep-green">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                Encrypted payment with Paystack & OPay. No payment secrets stored.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
