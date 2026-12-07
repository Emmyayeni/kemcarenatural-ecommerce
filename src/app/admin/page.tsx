import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { getAdminDashboardStats } from "@/services/dashboard.service";
import {
  TrendingUp,
  ShoppingBag,
  Plus,
  CreditCard,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { OrdersStatusChart } from "@/components/admin/OrdersStatusChart";

export const instant = false;

function formatStatusLabel(status: string): string {
  const clean = status.replace(/_/g, " ").toLowerCase();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function formatActivityAction(action: string): string {
  if (!action.includes("_") && action !== action.toUpperCase()) {
    return action;
  }
  const clean = action.replace(/_/g, " ").toLowerCase();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function getPaymentBadgeClass(status: string): string {
  const s = status.toUpperCase();
  if (s === "PAID" || s === "SUCCESS") return "bg-emerald-100 text-emerald-800";
  if (s === "PENDING") return "bg-amber-100 text-amber-800";
  if (s === "FAILED" || s === "REFUNDED" || s === "CANCELLED") {
    return "bg-red-100 text-red-800";
  }
  return "bg-sage text-deep-forest";
}

function getFulfilmentBadgeClass(status: string): string {
  const s = status.toUpperCase();
  if (s === "DELIVERED") return "bg-emerald-100 text-emerald-800";
  if (s === "SHIPPED" || s === "IN_TRANSIT") return "bg-sky-100 text-sky-800";
  if (s === "PENDING") return "bg-amber-100 text-amber-800";
  if (s === "CANCELLED") return "bg-red-100 text-red-800";
  return "bg-sage text-deep-forest";
}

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

  const todayLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  const primaryKpis = [
    {
      title: "Gross Revenue",
      value: formatPrice(stats.grossRevenueKobo),
      subtitle: "From all paid orders",
      icon: TrendingUp,
      href: "/admin/analytics",
    },
    {
      title: "Net Sales",
      value: formatPrice(stats.netSalesKobo),
      subtitle: "After discounts & promos",
      icon: CreditCard,
      href: "/admin/payments",
    },
    {
      title: "Total Orders",
      value: String(stats.totalOrders),
      subtitle: `${stats.fulfillmentCounts.delivered} delivered so far`,
      icon: ShoppingBag,
      href: "/admin/orders",
    },
    {
      title: "Average Order",
      value: formatPrice(stats.averageOrderValueKobo),
      subtitle: "Average per paid order",
      icon: TrendingUp,
      href: "/admin/analytics",
    },
  ];

  const operationalKpis = [
    {
      title: "Units Sold",
      value: String(stats.unitsSold),
      change: `${stats.totalActiveProducts} active`,
      href: "/admin/products",
      isAlert: false,
    },
    {
      title: "Customers",
      value: String(stats.activeCustomers),
      change: "Registered",
      href: "/admin/customers",
      isAlert: false,
    },
    {
      title: "Repeat Buyers",
      value: `${stats.repeatCustomerPercent}%`,
      change: "2+ orders",
      href: "/admin/customers",
      isAlert: false,
    },
    {
      title: "Pending Dispatch",
      value: String(stats.pendingDispatchCount),
      change: stats.pendingDispatchCount > 0 ? "Needs dispatch" : "All caught up",
      href: "/admin/delivery",
      isAlert: stats.pendingDispatchCount > 0,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* 1. Clean Apple-style Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium text-muted-grey">
            {todayLabel}
          </p>
          <h1 className="mt-0.5 text-2xl sm:text-[28px] font-semibold tracking-tight text-charcoal font-heading">
            Overview
          </h1>
          <p className="mt-1 text-xs text-muted-grey">
            Here’s how Kemcare Natural is performing.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/orders">
            <Button variant="outline" size="sm" className="gap-1.5 rounded-lg border-black/[0.08] bg-white hover:bg-[#F5F5F7]">
              <ShoppingBag className="h-3.5 w-3.5" />
              Orders
            </Button>
          </Link>

          <Link href="/admin/products/new">
            <Button size="sm" className="gap-1.5 rounded-lg">
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Operational Attention Strip */}
      {(stats.pendingDispatchCount > 0 || stats.lowStockProducts.length > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-white px-5 py-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2.5 text-charcoal">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              {stats.pendingDispatchCount > 0 && (
                <>
                  <strong className="font-semibold">
                    {stats.pendingDispatchCount}{" "}
                    {stats.pendingDispatchCount === 1 ? "order" : "orders"}
                  </strong>{" "}
                  awaiting dispatch
                </>
              )}
              {stats.pendingDispatchCount > 0 && stats.lowStockProducts.length > 0 && " · "}
              {stats.lowStockProducts.length > 0 && (
                <>
                  <strong className="font-semibold">
                    {stats.lowStockProducts.length}{" "}
                    {stats.lowStockProducts.length === 1 ? "product" : "products"}
                  </strong>{" "}
                  running low on stock
                </>
              )}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            {stats.pendingDispatchCount > 0 && (
              <Link
                href="/admin/delivery"
                className="font-medium text-forest hover:underline"
              >
                Dispatch queue
              </Link>
            )}
            {stats.lowStockProducts.length > 0 && (
              <Link
                href="/admin/inventory"
                className="font-medium text-forest hover:underline"
              >
                Stock ledger
              </Link>
            )}
          </div>
        </div>
      )}

      {/* 2. Primary KPIs + Unified Operational Strip */}
      <section aria-label="Key Performance Indicators" className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {primaryKpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.title}
                href={kpi.href}
                className="group rounded-2xl border border-black/[0.06] bg-white p-5 transition-colors hover:border-black/[0.14] focus-visible:outline-2 focus-visible:outline-forest focus-visible:outline-offset-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-grey">
                    {kpi.title}
                  </span>
                  <Icon className="h-4 w-4 text-muted-grey/70 group-hover:text-forest transition-colors" />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <p className="text-2xl sm:text-[28px] font-semibold tracking-tight text-charcoal font-heading tabular-nums">
                    {kpi.value}
                  </p>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-grey opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-grey">
                  {kpi.subtitle}
                </p>
              </Link>
            );
          })}
        </div>

        {/* Unified 4-column Operational Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-black/[0.06] rounded-2xl border border-black/[0.06] bg-white">
          {operationalKpis.map((kpi) => {
            return (
              <Link
                key={kpi.title}
                href={kpi.href}
                className="group flex flex-col justify-between p-4 sm:px-5 transition-colors hover:bg-[#F5F5F7]/60 first:rounded-t-2xl sm:first:rounded-l-2xl sm:first:rounded-tr-none last:rounded-b-2xl sm:last:rounded-r-2xl sm:last:rounded-bl-none focus-visible:outline-2 focus-visible:outline-forest focus-visible:outline-offset-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-grey">
                    {kpi.title}
                  </span>
                  {kpi.isAlert && (
                    <span className="h-2 w-2 rounded-full bg-amber-500" title="Action required" />
                  )}
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p className="text-xl font-semibold tracking-tight text-charcoal font-heading tabular-nums">
                    {kpi.value}
                  </p>
                  <span
                    className={`text-[11px] font-medium ${
                      kpi.isAlert ? "text-amber-700" : "text-muted-grey"
                    }`}
                  >
                    {kpi.change}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Visual Charts Section: Revenue Area + Orders Distribution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Revenue Analytics Chart */}
        <div className="lg:col-span-8 rounded-2xl border border-black/[0.06] bg-white p-6">
          <div className="flex items-center justify-between pb-4 mb-2">
            <div>
              <h2 className="text-[15px] font-semibold text-charcoal font-heading">
                Revenue
              </h2>
              <p className="text-xs text-muted-grey">
                Daily sales from confirmed payments
              </p>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-medium text-forest hover:underline"
            >
              Analytics
            </Link>
          </div>
          <RevenueChart data={stats.dailyRevenue} />
        </div>

        {/* Orders Fulfillment Distribution */}
        <div className="lg:col-span-4 rounded-2xl border border-black/[0.06] bg-white p-6 flex flex-col justify-between">
          <div className="pb-2">
            <h2 className="text-[15px] font-semibold text-charcoal font-heading">
              Fulfillment
            </h2>
            <p className="text-xs text-muted-grey">
              Breakdown of {stats.totalOrders}{" "}
              {stats.totalOrders === 1 ? "order" : "orders"}
            </p>
          </div>
          <OrdersStatusChart counts={stats.fulfillmentCounts} />
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-black/[0.06] text-xs">
            <div>
              <span className="text-muted-grey text-[11px]">Shipped</span>
              <p className="font-semibold text-charcoal tabular-nums">
                {stats.fulfillmentCounts.shipped} parcels
              </p>
            </div>
            <div>
              <span className="text-muted-grey text-[11px]">Delivered</span>
              <p className="font-semibold text-charcoal tabular-nums">
                {stats.fulfillmentCounts.delivered} parcels
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Top Products & Payment Gateways */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Top Products Table */}
        <div className="lg:col-span-7 rounded-2xl border border-black/[0.06] bg-white p-6">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h2 className="text-[15px] font-semibold text-charcoal font-heading">
                Top Products
              </h2>
              <p className="text-xs text-muted-grey">
                Best-selling items by units sold and remaining stock
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-forest hover:underline"
            >
              All products
            </Link>
          </div>

          <div className="overflow-x-auto">
            {stats.topProducts.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-muted-grey">
                  No products added yet.
                </p>
                <Link
                  href="/admin/products/new"
                  className="mt-2 inline-block text-xs font-medium text-forest hover:underline"
                >
                  Add your first product
                </Link>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.06] text-muted-grey">
                    <th className="pb-3 font-medium">Product</th>
                    <th className="pb-3 font-medium text-center">Units</th>
                    <th className="pb-3 font-medium text-right">Revenue</th>
                    <th className="pb-3 font-medium text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {stats.topProducts.map((item) => {
                    const stockBadge =
                      item.stock <= 0
                        ? "bg-red-50 text-red-700"
                        : item.stock <= 5
                        ? "bg-amber-50 text-amber-700"
                        : "bg-[#F5F5F7] text-charcoal";
                    return (
                      <tr key={item.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                        <td className="py-3 font-medium text-charcoal">
                          <Link
                            href={`/admin/products/${item.id}`}
                            className="block truncate max-w-xs hover:text-forest hover:underline"
                          >
                            {item.name}
                          </Link>
                          <span className="text-[11px] font-normal text-muted-grey">
                            {item.sku}
                          </span>
                        </td>
                        <td className="py-3 text-center font-medium text-charcoal tabular-nums">
                          {item.unitsSold}
                        </td>
                        <td className="py-3 text-right font-semibold text-charcoal tabular-nums">
                          {formatPrice(item.revenueKobo)}
                        </td>
                        <td className="py-3 text-right">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums ${stockBadge}`}>
                            {item.stock <= 0 ? "Out of stock" : `${item.stock} in stock`}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Payment Gateways & Inventory */}
        <div className="lg:col-span-5 space-y-4">
          {/* Payment Gateways Comparison */}
          <div className="rounded-2xl border border-black/[0.06] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-charcoal font-heading">
                Payment Gateways
              </h2>
              <Link
                href="/admin/payments"
                className="text-xs font-medium text-forest hover:underline"
              >
                Ledger
              </Link>
            </div>
            {gatewayTotal > 0 && (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F5F5F7] flex">
                <div
                  className="bg-forest transition-all"
                  style={{ width: `${paystackPct}%` }}
                  title={`Paystack: ${paystackPct}%`}
                />
                <div
                  className="bg-gold transition-all"
                  style={{ width: `${opayPct}%` }}
                  title={`OPay: ${opayPct}%`}
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-forest" />
                  <span className="text-xs font-medium text-muted-grey">Paystack</span>
                </div>
                <p className="mt-1 text-lg font-semibold text-charcoal font-heading tabular-nums">
                  {formatPrice(stats.paystackTotalKobo)}
                </p>
                <p className="text-[11px] text-muted-grey tabular-nums">
                  {gatewayTotal > 0 ? `${paystackPct}% of total` : "No payments yet"}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-gold" />
                  <span className="text-xs font-medium text-muted-grey">OPay</span>
                </div>
                <p className="mt-1 text-lg font-semibold text-charcoal font-heading tabular-nums">
                  {formatPrice(stats.opayTotalKobo)}
                </p>
                <p className="text-[11px] text-muted-grey tabular-nums">
                  {gatewayTotal > 0 ? `${opayPct}% of total` : "No payments yet"}
                </p>
              </div>
            </div>
          </div>

          {/* Inventory Attention */}
          <div className="rounded-2xl border border-black/[0.06] bg-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-charcoal font-heading">
                Inventory Health
              </h2>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                  stats.lowStockProducts.length > 0
                    ? "bg-amber-50 text-amber-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {stats.lowStockProducts.length > 0
                  ? `${stats.lowStockProducts.length} Low`
                  : "Healthy"}
              </span>
            </div>
            {stats.lowStockProducts.length > 0 ? (
              <ul className="divide-y divide-black/[0.06] text-xs text-charcoal">
                {stats.lowStockProducts.slice(0, 3).map((item) => (
                  <li key={item.sku} className="flex justify-between py-2 first:pt-0 last:pb-0">
                    <span className="truncate max-w-[200px]">{item.name}</span>
                    <span className="font-medium text-amber-700 tabular-nums">
                      {item.availableQuantity} left
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-grey">
                All {stats.totalActiveProducts} active products are well stocked.
              </p>
            )}
            <div className="pt-1">
              <Link href="/admin/inventory">
                <Button variant="outline" size="sm" className="w-full rounded-lg border-black/[0.08]">
                  Open Stock Ledger
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Recent Orders & Audit Feed */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Recent Orders Table */}
        <div className="lg:col-span-8 rounded-2xl border border-black/[0.06] bg-white p-6">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h2 className="text-[15px] font-semibold text-charcoal font-heading">
                Recent Orders
              </h2>
              <p className="text-xs text-muted-grey">
                Latest purchases and fulfillment status
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-forest hover:underline"
            >
              All orders
            </Link>
          </div>

          <div className="overflow-x-auto">
            {stats.recentOrders.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-grey">
                No orders yet. Customer purchases will appear here as they come in.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.06] text-muted-grey">
                    <th className="pb-3 font-medium">Order</th>
                    <th className="pb-3 font-medium">Customer</th>
                    <th className="pb-3 font-medium">Destination</th>
                    <th className="pb-3 font-medium text-right">Amount</th>
                    <th className="pb-3 font-medium text-center">Payment</th>
                    <th className="pb-3 font-medium text-center">Fulfilment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {stats.recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                      <td className="py-3 font-mono font-semibold text-forest">
                        <Link href={`/admin/orders/${o.id}`} className="hover:underline">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 font-medium text-charcoal">
                        {o.customerName}
                      </td>
                      <td className="py-3 text-muted-grey">{o.destination}</td>
                      <td className="py-3 text-right font-semibold text-charcoal tabular-nums">
                        {formatPrice(o.totalAmount)}
                      </td>
                      <td className="py-3 text-center">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${getPaymentBadgeClass(
                            o.paymentStatus
                          )}`}
                        >
                          {formatStatusLabel(o.paymentStatus)}
                        </span>
                      </td>
                      <td className="py-3 text-center">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${getFulfilmentBadgeClass(
                            o.fulfilmentStatus
                          )}`}
                        >
                          {formatStatusLabel(o.fulfilmentStatus)}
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
        <div className="lg:col-span-4 rounded-2xl border border-black/[0.06] bg-white p-6 space-y-4">
          <h2 className="text-[15px] font-semibold text-charcoal font-heading">
            Recent Activity
          </h2>
          {stats.recentAuditLogs.length === 0 ? (
            <p className="text-xs text-muted-grey">
              Recent store and inventory updates will appear here.
            </p>
          ) : (
            <div className="divide-y divide-black/[0.06] text-xs">
              {stats.recentAuditLogs.map((act, i) => (
                <div key={i} className="flex items-start justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                  <span className="text-charcoal">{formatActivityAction(act.action)}</span>
                  <span className="text-[11px] text-muted-grey shrink-0 tabular-nums">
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
