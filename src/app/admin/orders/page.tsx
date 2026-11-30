import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { Search, ShoppingCart, Filter, Eye, Truck, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export const instant = false;

const ordersList = [
  {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Sales & Orders
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Customer Orders ({ordersList.length})
          </h1>
          <p className="text-xs text-muted-grey">
            View customer purchases, payment verification snapshots, and manage delivery dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 shadow-2xs">
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-light-border bg-white p-4 shadow-2xs">
        <div className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            placeholder="Search order #, customer, city..."
            className="w-full rounded-full border border-light-border bg-cream/40 pl-9 pr-4 py-2 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select className="rounded-full border border-light-border bg-cream/40 px-3.5 py-1.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest">
            <option value="">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          <select className="rounded-full border border-light-border bg-cream/40 px-3.5 py-1.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest">
            <option value="">All Fulfilment</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="READY_TO_SHIP">Ready for Dispatch</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-light-border bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-light-border bg-cream/50 text-muted-grey">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Order</th>
                <th className="py-3.5 px-4 font-semibold">Customer</th>
                <th className="py-3.5 px-6 font-semibold">Items Snapshot</th>
                <th className="py-3.5 px-4 font-semibold text-right">Total</th>
                <th className="py-3.5 px-4 font-semibold text-center">Payment</th>
                <th className="py-3.5 px-4 font-semibold text-center">Fulfilment</th>
                <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {ordersList.map((order) => (
                <tr key={order.orderNumber} className="hover:bg-cream/40 transition-colors">
                  <td className="py-3.5 px-6">
                    <p className="font-mono font-bold text-forest">
                      {order.orderNumber}
                    </p>
                    <p className="text-[10px] text-muted-grey">{order.date}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-charcoal font-heading">
                      {order.customer}
                    </p>
                    <p className="text-[10px] text-muted-grey truncate max-w-xs">
                      {order.destination}
                    </p>
                  </td>
                  <td className="py-3.5 px-6 text-charcoal max-w-xs truncate">
                    {order.itemsSummary}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-charcoal">
                    {formatPrice(order.total)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {order.paymentStatus}
                    </span>
                    <span className="block text-[9px] text-muted-grey mt-0.5">
                      {order.gateway}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="rounded-full bg-sage px-2.5 py-0.5 text-[10px] font-bold text-deep-forest">
                      {order.fulfilmentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      type="button"
                      className="rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-charcoal"
                      title="View order details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
