"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  destination: string;
  itemsSummary: string;
  total: number;
  gateway: string;
  paymentStatus: string;
  fulfilmentStatus: string;
  tracking: string | null;
  date: string;
}

export function OrdersTableClient({ orders }: { orders: AdminOrderRow[] }) {
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [fulfilmentFilter, setFulfilmentFilter] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (paymentFilter && o.paymentStatus !== paymentFilter) return false;
      if (fulfilmentFilter && o.fulfilmentStatus !== fulfilmentFilter) return false;
      if (q) {
        const match =
          o.orderNumber.toLowerCase().includes(q) ||
          o.customer.toLowerCase().includes(q) ||
          o.destination.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [orders, search, paymentFilter, fulfilmentFilter]);

  return (
    <>
      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-light-border bg-white p-4 shadow-2xs">
        <div className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, city..."
            className="w-full rounded-full border border-light-border bg-cream/40 pl-9 pr-4 py-2 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-grey" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-full border border-light-border bg-cream/40 px-3.5 py-1.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
          >
            <option value="">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          <select
            value={fulfilmentFilter}
            onChange={(e) => setFulfilmentFilter(e.target.value)}
            className="rounded-full border border-light-border bg-cream/40 px-3.5 py-1.5 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
          >
            <option value="">All Fulfilment</option>
            <option value="UNFULFILLED">Unfulfilled</option>
            <option value="PROCESSING">Processing</option>
            <option value="READY_TO_SHIP">Ready for Dispatch</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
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
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-muted-grey">
                    No orders match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.orderNumber} className="hover:bg-cream/40 transition-colors">
                    <td className="py-3.5 px-6">
                      <Link
                        href={`/admin/orders/${order.id || order.orderNumber}`}
                        className="font-mono font-bold text-forest hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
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
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          order.paymentStatus === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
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
                      <Link
                        href={`/admin/orders/${order.id || order.orderNumber}`}
                        className="inline-flex rounded-lg p-1.5 text-muted-grey hover:bg-cream hover:text-charcoal"
                        title="View order details"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
