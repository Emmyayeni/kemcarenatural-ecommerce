import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAdminOrders } from "@/services/order.service";
import {
  OrdersTableClient,
  type AdminOrderRow,
} from "@/components/admin/OrdersTableClient";

export const instant = false;

export default async function AdminOrdersPage() {
  await requireAdmin();

  let liveOrders: AdminOrderRow[] = [];
  try {
    const raw = await getAdminOrders();
    if (raw && raw.length > 0) {
      liveOrders = raw.map((o) => {
        const addr = o.shippingAddress as Record<string, string> | null;
        const destination = addr ? `${addr.city || ""}, ${addr.state || ""}` : "Nigeria";
        return {
          id: o.id,
          orderNumber: o.orderNumber,
          customer: o.customerName,
          email: o.customerEmail,
          destination,
          itemsSummary: `Order Total: ${formatPrice(o.totalAmount)}`,
          total: o.totalAmount,
          gateway: "PAYSTACK",
          paymentStatus: o.paymentStatus,
          fulfilmentStatus: o.fulfilmentStatus,
          tracking: o.trackingNumber,
          date: o.placedAt
            ? new Date(o.placedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "Recent",
        };
      });
    }
  } catch (err) {
    console.error("Failed to query live orders:", err);
  }

  const displayOrders = liveOrders;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Sales & Orders
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Customer Orders ({displayOrders.length})
          </h1>
          <p className="text-xs text-muted-grey">
            View customer purchases, payment verification snapshots, and manage delivery dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a href="/api/admin/reports/orders" download className="inline-flex">
            <Button variant="outline" size="sm" className="gap-1.5 shadow-2xs">
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </a>
        </div>
      </div>

      <OrdersTableClient orders={displayOrders} />
    </div>
  );
}
