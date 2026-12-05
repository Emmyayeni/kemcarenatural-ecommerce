import { requireAuth } from "@/lib/permissions";
import Link from "next/link";
import { Package, MapPin, Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOrdersByUserId } from "@/repositories/order.repository";
import { getCustomerProfileByUserId } from "@/repositories/customer.repository";
import { formatPrice } from "@/lib/utils";

export const instant = false;

export default async function CustomerProfilePage() {
  const user = await requireAuth("/profile");

  let userOrders: Awaited<ReturnType<typeof getOrdersByUserId>> = [];
  let savedAddressCount = 0;

  try {
    const [ordersRes, profileRes] = await Promise.all([
      getOrdersByUserId(user.id),
      getCustomerProfileByUserId(user.id),
    ]);
    userOrders = ordersRes ?? [];
    savedAddressCount = profileRes?.addresses?.length ?? 0;
  } catch (err) {
    console.error("Failed to load account overview:", err);
  }

  const recentOrders = userOrders.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-grey">
            Total Orders
          </span>
          <p className="text-3xl font-bold text-charcoal font-heading">
            {userOrders.length}
          </p>
          <p className="text-[11px] text-muted-grey">
            {userOrders.length === 1 ? "Order placed" : "Orders placed"}
          </p>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-grey">
            Saved Addresses
          </span>
          <p className="text-3xl font-bold text-charcoal font-heading">
            {savedAddressCount}
          </p>
          <p className="text-[11px] text-muted-grey">
            {savedAddressCount === 0
              ? "No saved delivery addresses"
              : "Delivery locations on file"}
          </p>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-grey">
            Account Status
          </span>
          <div className="flex items-center gap-1.5 pt-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <p className="text-base font-bold text-charcoal font-heading">
              Active Verified
            </p>
          </div>
          <p className="text-[11px] text-muted-grey">Customer privileges active</p>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="rounded-2xl border border-light-border bg-white p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="flex items-center justify-between border-b border-light-border pb-4">
          <div>
            <h2 className="text-lg font-bold text-charcoal font-heading">
              Recent Orders & Delivery Status
            </h2>
            <p className="text-xs text-muted-grey">
              Track active dispatches and view historical receipts.
            </p>
          </div>
          <Link
            href="/profile/orders"
            className="text-xs font-semibold text-forest hover:underline"
          >
            View all orders →
          </Link>
        </div>

        {recentOrders.length > 0 ? (
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-light-border bg-cream/30 p-4 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-forest">
                    {order.orderNumber}
                  </span>
                  <p className="text-[11px] text-muted-grey">
                    {new Date(order.placedAt).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    {order.paymentStatus}
                  </span>
                  <span className="rounded-full bg-sage px-2.5 py-0.5 text-[10px] font-bold text-deep-forest">
                    {order.fulfilmentStatus}
                  </span>
                  <span className="font-bold text-charcoal">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-forest mb-3">
              <Package className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-charcoal font-heading">
              No orders placed yet
            </h3>
            <p className="mt-1 max-w-sm text-xs text-muted-grey">
              When you complete purchases, your order numbers, live status, and
              tracking updates will display here.
            </p>
            <Link href="/shop" className="mt-5">
              <Button size="sm">Explore Our Botanicals</Button>
            </Link>
          </div>
        )}
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Link
          href="/profile/addresses"
          className="group rounded-2xl border border-light-border bg-white p-6 transition-all hover:border-forest/40 hover:shadow-xs flex items-start gap-4"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-forest">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-charcoal font-heading group-hover:text-forest transition-colors">
              Manage Delivery Addresses
            </h3>
            <p className="mt-1 text-xs text-muted-grey leading-relaxed">
              Add or update your delivery street addresses, states, and contact
              numbers for faster checkout.
            </p>
          </div>
        </Link>

        <Link
          href="/profile/wishlist"
          className="group rounded-2xl border border-light-border bg-white p-6 transition-all hover:border-forest/40 hover:shadow-xs flex items-start gap-4"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-forest">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-charcoal font-heading group-hover:text-forest transition-colors">
              Saved Botanical Wishlist
            </h3>
            <p className="mt-1 text-xs text-muted-grey leading-relaxed">
              Revisit your favourite remedies and quickly add them to your cart
              whenever you are ready.
            </p>
          </div>
        </Link>

        <Link
          href="/cart"
          className="group rounded-2xl border border-light-border bg-white p-6 transition-all hover:border-forest/40 hover:shadow-xs flex items-start gap-4"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-forest">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-charcoal font-heading group-hover:text-forest transition-colors">
              Shopping Cart
            </h3>
            <p className="mt-1 text-xs text-muted-grey leading-relaxed">
              Review items in your basket and continue to checkout.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
