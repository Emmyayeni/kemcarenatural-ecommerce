import { requireAuth } from "@/lib/permissions";
import Link from "next/link";
import { Package, MapPin, Heart, Shield, ArrowRight, Truck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function CustomerAccountPage() {
  const user = await requireAuth("/account");

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-grey">
            Total Orders
          </span>
          <p className="text-3xl font-bold text-charcoal font-heading">0</p>
          <p className="text-[11px] text-muted-grey">Completed purchases</p>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-grey">
            Saved Addresses
          </span>
          <p className="text-3xl font-bold text-charcoal font-heading">1</p>
          <p className="text-[11px] text-muted-grey">Primary Lagos address</p>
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
            href="/account/orders"
            className="text-xs font-semibold text-forest hover:underline"
          >
            View all orders →
          </Link>
        </div>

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
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Link
          href="/account/addresses"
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
          href="/account/wishlist"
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
      </div>
    </div>
  );
}
