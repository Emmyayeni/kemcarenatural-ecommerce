import { requireAuth } from "@/lib/permissions";
import { getOrdersByUserId } from "@/repositories/order.repository";
import { formatPrice } from "@/lib/utils";
import { Package, Truck, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function CustomerOrdersPage() {
  const user = await requireAuth("/account/orders");
  let ordersList: any[] = [];

  try {
    ordersList = await getOrdersByUserId(user.id);
  } catch (error) {
    console.error("Error fetching customer orders:", error);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-light-border pb-4">
        <h2 className="text-xl font-bold text-charcoal font-heading">
          Order History & Tracking
        </h2>
        <p className="text-xs text-muted-grey">
          All purchases placed with your Kemcare account.
        </p>
      </div>

      {ordersList.length > 0 ? (
        <div className="space-y-4">
          {ordersList.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-light-border pb-3">
                <div>
                  <span className="font-mono text-xs font-bold text-forest">
                    {order.orderNumber}
                  </span>
                  <p className="text-[11px] text-muted-grey">
                    Placed on{" "}
                    {new Date(order.placedAt).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    {order.paymentStatus}
                  </span>
                  <span className="rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-semibold text-deep-forest">
                    {order.fulfilmentStatus}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-medium text-charcoal">
                    Total Amount: <strong>{formatPrice(order.totalAmount)}</strong>
                  </p>
                  <p className="text-muted-grey mt-0.5">
                    Delivery via {order.deliveryMethod || "Standard Courier"}
                  </p>
                </div>

                {order.trackingNumber && (
                  <div className="rounded-lg bg-sage/40 px-3 py-1.5 text-xs text-deep-forest">
                    Tracking: <strong>{order.trackingNumber}</strong>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-light-border bg-white p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-forest mx-auto mb-3">
            <Package className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-charcoal font-heading">
            No order records found
          </h3>
          <p className="mt-1 text-xs text-muted-grey max-w-sm mx-auto">
            You have not placed any orders yet. Discover our botanical remedies
            and complete your first order.
          </p>
          <Link href="/shop" className="mt-5 inline-block">
            <Button size="sm">Browse Shop</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
