import Link from "next/link";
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

const sampleOrders = [
  {
    id: "ord-1",
    orderNumber: "KEM-104921",
    customer: "Amaka Adeleke",
    email: "customer@example.com",
    destination: "Lekki, Lagos",
    itemsSummary: "Moringa Powder (250g) × 2",
    total: 1600000,
    gateway: "PAYSTACK",
    paymentStatus: "PAID",
    fulfilmentStatus: "READY_TO_SHIP",
    tracking: "TRK-LOS-8912",
    date: "30 Nov 2026",
  },
  {
    id: "ord-2",
    orderNumber: "KEM-104920",
    customer: "Babatunde Fashola",
    email: "babatunde@example.com",
    destination: "Ikeja, Lagos",
    itemsSummary: "Vitality Tea (20 bags) × 1",
    total: 850000,
    gateway: "PAYSTACK",
    paymentStatus: "PAID",
    fulfilmentStatus: "SHIPPED",
    tracking: "TRK-LOS-8890",
    date: "29 Nov 2026",
  },
  {
    id: "ord-3",
    orderNumber: "KEM-104919",
    customer: "Ngozi Okonjo",
    email: "ngozi@example.com",
    destination: "Abuja, FCT",
    itemsSummary: "Moringa Powder × 1, Neem Oil × 2",
    total: 2420000,
    gateway: "OPAY",
    paymentStatus: "PAID",
    fulfilmentStatus: "PROCESSING",
    tracking: null,
    date: "29 Nov 2026",
  },
  {
    id: "ord-4",
    orderNumber: "KEM-104918",
    customer: "Ibrahim Shehu",
    email: "ibrahim@example.com",
    destination: "Kano",
    itemsSummary: "Shea & Calendula Butter × 2",
    total: 1400000,
    gateway: "PAYSTACK",
    paymentStatus: "PAID",
    fulfilmentStatus: "DELIVERED",
    tracking: "TRK-KNO-3321",
    date: "28 Nov 2026",
  },
];

export default async function AdminOrdersPage() {
  await requireAdmin();

  let liveOrders: any[] = [];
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

  const displayOrders = liveOrders.length > 0 ? liveOrders : sampleOrders;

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

      <OrdersTableClient orders={displayOrders as AdminOrderRow[]} />
    </div>
  );
}
