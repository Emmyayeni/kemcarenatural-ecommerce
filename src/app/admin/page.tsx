import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { getAdminDashboardStats } from "@/services/dashboard.service";
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  Plus,
  CreditCard,
  Truck,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { OrdersStatusChart } from "@/components/admin/OrdersStatusChart";

export const instant = false;

export default async function AdminOverviewPage() {
  await requireAdmin();

  const stats = await getAdminDashboardStats().catch(() => ({
    grossRevenueKobo: 0,
    netSalesKobo: 0,
    totalOrders: 0,
    averageOrderValueKobo: 0,
    unitsSold: 0,
    activeCustomers: 0,
    repeatCustomerPercent: 0,
    pendingDispatchCount: 0,
    paystackTotalKobo: 0,
    opayTotalKobo: 0,
    fulfillmentCounts: {
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
    },
    dailyRevenue: [],
    regionalSales: [],
    categorySales: [],
    recentOrders: [],
    topProducts: [],
    lowStockProducts: [],
    totalActiveProducts: 0,
    recentAuditLogs: [],
  }));

  const gatewayTotal = stats.paystackTotalKobo + stats.opayTotalKobo;
  const paystackPct =
    gatewayTotal > 0
      ? Math.round((stats.paystackTotalKobo / gatewayTotal) * 100)
      : 0;
  const opayPct = gatewayTotal > 0 ? 100 - paystackPct : 0;

  const kpiCards = [
    {
      title: "Total Gross Revenue",
      value: formatPrice(stats.grossRevenueKobo),
      change: "Live DB",
      period: "paid orders",
      icon: TrendingUp,
    },
    {
      title: "Net Sales",
      value: formatPrice(stats.netSalesKobo),
      change: "Live DB",
      period: "after discounts",
      icon: CreditCard,
    },
    {
      title: "Total Orders",
      value: String(stats.totalOrders),
      change: `${stats.fulfillmentCounts.delivered} delivered`,
      period: "all time",
      icon: ShoppingBag,
    },
    {
      title: "Average Order Value",
      value: formatPrice(stats.averageOrderValueKobo),
      change: "Per paid order",
      period: "cart average",
      icon: TrendingUp,
    },
    {
      title: "Units Sold",
      value: String(stats.unitsSold),
      change: `${stats.totalActiveProducts} SKUs`,
      period: "botanical items",
      icon: Package,
    },
    {
      title: "Active Customers",
      value: String(stats.activeCustomers),
      change: "Registered",
      period: "store accounts",
      icon: Users,
    },
    {
      title: "Repeat Customers",
      value: `${stats.repeatCustomerPercent}%`,
      change: "Retention",
      period: "2+ orders",
      icon: Users,
    },
    {
      title: "Pending Dispatch",
      value: String(stats.pendingDispatchCount),
      change: stats.pendingDispatchCount > 0 ? "Action req." : "Clear",
      period: "awaiting shipment",
      icon: Truck,
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Executive Summary
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-charcoal font-heading">
            Store Performance &amp; Operations
          </h1>
          <p className="mt-1 text-xs text-muted-grey">
            Real-time sales, order fulfillment, and inventory health for Kemcare Natural.
          </p>
        </div>

        {/* Date Filter & Quick Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-light-border bg-white px-4 py-2 text-xs font-semibold text-charcoal shadow-2xs">
            <Calendar className="h-3.5 w-3.5 text-forest" />
            <span>Live Neon PostgreSQL</span>
          </div>

          <Link href="/admin/products/new">
            <Button size="sm" className="gap-1.5 shadow-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. 8 KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs transition-all hover:border-forest/30"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-grey">
                  {kpi.title}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage text-forest">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-charcoal font-heading">
                {kpi.value}
              </p>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {kpi.change}
                </span>
                <span className="text-muted-grey">{kpi.period}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Visual Charts Section: Revenue Area + Orders Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Revenue Analytics Chart */}
        <div className="lg:col-span-8 rounded-2xl border border-light-border bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between border-b border-light-border pb-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-charcoal font-heading">
                Verified Revenue Trend
              </h2>
              <p className="text-xs text-muted-grey">
                Daily verified transactions (excl. unverified/cancelled carts)
              </p>
            </div>
            <Link
              href="/admin/analytics"
              className="flex items-center gap-1.5 text-xs text-forest font-semibold hover:underline"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Full Analytics</span>
            </Link>
          </div>
          <RevenueChart data={stats.dailyRevenue} />
        </div>

        {/* Orders Fulfillment Distribution */}
        <div className="lg:col-span-4 rounded-2xl border border-light-border bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-light-border pb-4 mb-2">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Order Fulfillment
            </h2>
            <p className="text-xs text-muted-grey">
              Current stage distribution across {stats.totalOrders} orders
            </p>
          </div>
          <OrdersStatusChart counts={stats.fulfillmentCounts} />
          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-light-border text-xs">
            <div className="rounded-lg bg-cream p-2">
              <span className="text-muted-grey text-[10px]">Shipped</span>
              <p className="font-bold text-charcoal">
                {stats.fulfillmentCounts.shipped} parcels
              </p>
            </div>
            <div className="rounded-lg bg-cream p-2">
              <span className="text-muted-grey text-[10px]">Delivered</span>
              <p className="font-bold text-charcoal">
                {stats.fulfillmentCounts.delivered} parcels
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Top Products & Payment Gateways */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top Products Table */}
        <div className="lg:col-span-7 rounded-2xl border border-light-border bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between border-b border-light-border pb-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-charcoal font-heading">
                Catalogue &amp; Top Formulations
              </h2>
              <p className="text-xs text-muted-grey">
                Active SKUs ordered by units sold and available stock
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-forest hover:underline"
            >
              All products →
            </Link>
          </div>

          <div className="overflow-x-auto">
            {stats.topProducts.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-grey">
                No products found in the database yet.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-light-border text-muted-grey">
                    <th className="pb-3 font-semibold">Product</th>
                    <th className="pb-3 font-semibold text-center">Units Sold</th>
                    <th className="pb-3 font-semibold text-right">Revenue</th>
                    <th className="pb-3 font-semibold text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-border">
                  {stats.topProducts.map((item) => (
                    <tr key={item.id} className="hover:bg-cream/40">
                      <td className="py-3 font-bold text-charcoal">
                        <p className="truncate max-w-xs">{item.name}</p>
                        <span className="text-[10px] font-normal text-muted-grey">
                          {item.sku}
                        </span>
                      </td>
                      <td className="py-3 text-center font-semibold text-charcoal">
                        {item.unitsSold}
                      </td>
                      <td className="py-3 text-right font-bold text-forest">
                        {formatPrice(item.revenueKobo)}
                      </td>
                      <td className="py-3 text-right">
                        <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                          {item.stock} in stock
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Payment Gateways & Quick Links */}
        <div className="lg:col-span-5 space-y-6">
          {/* Payment Gateways Comparison */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-3">
            <h2 className="text-base font-bold text-charcoal font-heading border-b border-light-border pb-3">
              Payment Gateway Breakdown
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-light-border bg-cream/40 p-4 space-y-1">
                <span className="text-xs font-bold text-charcoal">Paystack</span>
                <p className="text-lg font-bold text-forest font-heading">
                  {formatPrice(stats.paystackTotalKobo)}
                </p>
                <p className="text-[10px] text-muted-grey">
                  {paystackPct}% of paid volume
                </p>
              </div>
              <div className="rounded-xl border border-light-border bg-cream/40 p-4 space-y-1">
                <span className="text-xs font-bold text-charcoal">OPay</span>
                <p className="text-lg font-bold text-forest font-heading">
                  {formatPrice(stats.opayTotalKobo)}
                </p>
                <p className="text-[10px] text-muted-grey">
                  {opayPct}% of paid volume
                </p>
              </div>
            </div>
          </div>

          {/* Inventory Attention */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-light-border pb-3">
              <h2 className="text-base font-bold text-charcoal font-heading">
                Inventory Alerts
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  stats.lowStockProducts.length > 0
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {stats.lowStockProducts.length > 0
                  ? `${stats.lowStockProducts.length} Low Stock`
                  : "Healthy"}
              </span>
            </div>
            {stats.lowStockProducts.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-charcoal">
                {stats.lowStockProducts.slice(0, 3).map((item) => (
                  <li key={item.sku} className="flex justify-between">
                    <span className="truncate max-w-[200px]">{item.name}</span>
                    <span className="font-semibold text-amber-700">
                      {item.availableQuantity} left
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-grey">
                All {stats.totalActiveProducts} active catalogue SKUs are operating
                safely above their low-stock thresholds.
              </p>
            )}
            <div className="pt-2">
              <Link href="/admin/inventory">
                <Button variant="outline" size="sm" className="w-full">
                  Open Stock Ledger
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Recent Orders & Audit Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders Table */}
        <div className="lg:col-span-8 rounded-2xl border border-light-border bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between border-b border-light-border pb-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-charcoal font-heading">
                Recent Orders
              </h2>
              <p className="text-xs text-muted-grey">
                Latest customer purchases awaiting fulfillment or in transit
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-forest hover:underline"
            >
              Manage all orders →
            </Link>
          </div>

          <div className="overflow-x-auto">
            {stats.recentOrders.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-grey">
                No orders placed yet. New customer orders will appear here automatically.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-light-border text-muted-grey">
                    <th className="pb-3 font-semibold">Order</th>
                    <th className="pb-3 font-semibold">Customer</th>
                    <th className="pb-3 font-semibold">Destination</th>
                    <th className="pb-3 font-semibold text-right">Amount</th>
                    <th className="pb-3 font-semibold text-center">Payment</th>
                    <th className="pb-3 font-semibold text-center">Fulfilment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-border">
                  {stats.recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-cream/40">
                      <td className="py-3 font-mono font-bold text-forest">
                        <Link href={`/admin/orders/${o.id}`} className="hover:underline">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 font-medium text-charcoal">
                        {o.customerName}
                      </td>
                      <td className="py-3 text-muted-grey">{o.destination}</td>
                      <td className="py-3 text-right font-bold text-charcoal">
                        {formatPrice(o.totalAmount)}
                      </td>
                      <td className="py-3 text-center">
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 text-center">
                        <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                          {o.fulfilmentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Activity Log */}
        <div className="lg:col-span-4 rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-charcoal font-heading border-b border-light-border pb-3">
            Administrative Audit Feed
          </h2>
          {stats.recentAuditLogs.length === 0 ? (
            <p className="text-xs text-muted-grey">
              No administrative actions logged yet.
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {stats.recentAuditLogs.map((act, i) => (
                <div key={i} className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-forest shrink-0" />
                    <span className="text-charcoal">{act.action}</span>
                  </div>
                  <span className="text-[10px] text-muted-grey shrink-0">
                    {new Date(act.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
