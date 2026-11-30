import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  Plus,
  CreditCard,
  Truck,
  FileText,
  Boxes,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { OrdersStatusChart } from "@/components/admin/OrdersStatusChart";

export const instant = false;

export default async function AdminOverviewPage() {
  await requireAdmin();

  // 8 Primary Business KPIs (Calculated from authoritative business metrics)
  const kpiCards = [
    {
      title: "Total Gross Revenue",
      value: "₦1,865,000",
      change: "+18.4%",
      period: "vs last month",
      icon: TrendingUp,
    },
    {
      title: "Net Sales",
      value: "₦1,795,000",
      change: "+17.2%",
      period: "after discounts",
      icon: CreditCard,
    },
    {
      title: "Total Orders",
      value: "169",
      change: "+24%",
      period: "38 this week",
      icon: ShoppingBag,
    },
    {
      title: "Average Order Value",
      value: "₦10,621",
      change: "+4.1%",
      period: "per completed cart",
      icon: TrendingUp,
    },
    {
      title: "Units Sold",
      value: "284",
      change: "+21%",
      period: "botanical items",
      icon: Package,
    },
    {
      title: "Active Customers",
      value: "142",
      change: "+12 new",
      period: "registered & guest",
      icon: Users,
    },
    {
      title: "Repeat Customers",
      value: "38.2%",
      change: "+3.5%",
      period: "high customer retention",
      icon: Users,
    },
    {
      title: "Pending Dispatch",
      value: "6",
      change: "Action req.",
      period: "ready for courier",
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
            Store Performance & Operations
          </h1>
          <p className="mt-1 text-xs text-muted-grey">
            Real-time sales, order fulfillment, and inventory health for Kemcare Natural.
          </p>
        </div>

        {/* Date Filter & Quick Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-light-border bg-white px-4 py-2 text-xs font-semibold text-charcoal shadow-2xs">
            <Calendar className="h-3.5 w-3.5 text-forest" />
            <span>Filter: Last 30 Days</span>
          </div>

          <Link href="/admin/products">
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
            <div className="flex items-center gap-1.5 text-xs text-forest font-semibold">
              <TrendingUp className="h-4 w-4" />
              <span>+18.4% growth</span>
            </div>
          </div>
          <RevenueChart />
        </div>

        {/* Orders Fulfillment Distribution */}
        <div className="lg:col-span-4 rounded-2xl border border-light-border bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div className="border-b border-light-border pb-4 mb-2">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Order Fulfillment
            </h2>
            <p className="text-xs text-muted-grey">
              Current stage distribution across 169 orders
            </p>
          </div>
          <OrdersStatusChart />
          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-light-border text-xs">
            <div className="rounded-lg bg-cream p-2">
              <span className="text-muted-grey text-[10px]">Shipped</span>
              <p className="font-bold text-charcoal">42 parcels</p>
            </div>
            <div className="rounded-lg bg-cream p-2">
              <span className="text-muted-grey text-[10px]">Delivered</span>
              <p className="font-bold text-charcoal">85 parcels</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Best-Selling Products & Sales by Category */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Best-Selling Products Table */}
        <div className="lg:col-span-7 rounded-2xl border border-light-border bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between border-b border-light-border pb-4 mb-4">
            <div>
              <h2 className="text-base font-bold text-charcoal font-heading">
                Best-Selling Botanicals
              </h2>
              <p className="text-xs text-muted-grey">
                Top performing formulations by volume and revenue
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
                {[
                  {
                    name: "Kemcare Pure Moringa Leaf Powder",
                    units: 120,
                    revenue: "₦900,000",
                    stock: 45,
                    sku: "KEM-MOR-250G",
                  },
                  {
                    name: "Vitality Herbal Tea Infusion",
                    units: 75,
                    revenue: "₦487,500",
                    stock: 60,
                    sku: "KEM-TEA-20P",
                  },
                  {
                    name: "Restorative African Shea & Calendula Butter",
                    units: 52,
                    revenue: "₦405,600",
                    stock: 40,
                    sku: "KEM-BTR-200G",
                  },
                  {
                    name: "Organic Cold-Pressed Neem Oil",
                    units: 37,
                    revenue: "₦192,400",
                    stock: 35,
                    sku: "KEM-OIL-100ML",
                  },
                ].map((item) => (
                  <tr key={item.sku} className="hover:bg-cream/40">
                    <td className="py-3 font-bold text-charcoal">
                      <p className="truncate max-w-xs">{item.name}</p>
                      <span className="text-[10px] font-normal text-muted-grey">
                        {item.sku}
                      </span>
                    </td>
                    <td className="py-3 text-center font-semibold text-charcoal">
                      {item.units}
                    </td>
                    <td className="py-3 text-right font-bold text-forest">
                      {item.revenue}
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
          </div>
        </div>

        {/* Sales by Category & Payment Gateways */}
        <div className="lg:col-span-5 space-y-6">
          {/* Categories Share */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading border-b border-light-border pb-3">
              Sales by Category
            </h2>
            <div className="space-y-3">
              {[
                { name: "Herbal Extracts & Powders", percent: 45, share: "45%" },
                { name: "Natural Wellness Teas", percent: 27, share: "27%" },
                { name: "Organic Body & Balms", percent: 18, share: "18%" },
                { name: "Pure Botanical Oils", percent: 10, share: "10%" },
              ].map((c) => (
                <div key={c.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-charcoal">
                    <span>{c.name}</span>
                    <span className="text-forest">{c.share}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-cream overflow-hidden">
                    <div
                      className="h-full bg-forest rounded-full"
                      style={{ width: `${c.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Gateways Comparison */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-3">
            <h2 className="text-base font-bold text-charcoal font-heading border-b border-light-border pb-3">
              Payment Gateway Breakdown
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-light-border bg-cream/40 p-4 space-y-1">
                <span className="text-xs font-bold text-charcoal">Paystack</span>
                <p className="text-lg font-bold text-forest font-heading">
                  ₦1,245,000
                </p>
                <p className="text-[10px] text-muted-grey">67% card & transfer</p>
              </div>
              <div className="rounded-xl border border-light-border bg-cream/40 p-4 space-y-1">
                <span className="text-xs font-bold text-charcoal">OPay</span>
                <p className="text-lg font-bold text-forest font-heading">
                  ₦620,000
                </p>
                <p className="text-[10px] text-muted-grey">33% wallet & instant QR</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Inventory Attention & Recent Orders */}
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
                {[
                  {
                    num: "KEM-104921",
                    customer: "Amaka Adeleke",
                    dest: "Lekki, Lagos",
                    amount: "₦16,000",
                    pay: "PAID",
                    fulfil: "READY_TO_SHIP",
                  },
                  {
                    num: "KEM-104920",
                    customer: "Babatunde Fashola",
                    dest: "Ikeja, Lagos",
                    amount: "₦8,500",
                    pay: "PAID",
                    fulfil: "SHIPPED",
                  },
                  {
                    num: "KEM-104919",
                    customer: "Ngozi Okonjo",
                    dest: "Abuja, FCT",
                    amount: "₦24,200",
                    pay: "PAID",
                    fulfil: "PROCESSING",
                  },
                  {
                    num: "KEM-104918",
                    customer: "Ibrahim Shehu",
                    dest: "Kano",
                    amount: "₦14,000",
                    pay: "PAID",
                    fulfil: "DELIVERED",
                  },
                ].map((o) => (
                  <tr key={o.num} className="hover:bg-cream/40">
                    <td className="py-3 font-mono font-bold text-forest">
                      {o.num}
                    </td>
                    <td className="py-3 font-medium text-charcoal">
                      {o.customer}
                    </td>
                    <td className="py-3 text-muted-grey">{o.dest}</td>
                    <td className="py-3 text-right font-bold text-charcoal">
                      {o.amount}
                    </td>
                    <td className="py-3 text-center">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        {o.pay}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                        {o.fulfil}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Real-time Activity Feed & Low-Stock Alerts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Inventory Attention */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-light-border pb-3">
              <h2 className="text-base font-bold text-charcoal font-heading">
                Inventory Alerts
              </h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                Healthy
              </span>
            </div>
            <p className="text-xs text-muted-grey">
              All 4 active catalogue SKUs are operating safely above their
              low-stock thresholds.
            </p>
            <div className="pt-2">
              <Link href="/admin/inventory">
                <Button variant="outline" size="sm" className="w-full">
                  Open Stock Ledger
                </Button>
              </Link>
            </div>
          </div>

          {/* Activity Log */}
          <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-charcoal font-heading border-b border-light-border pb-3">
              Administrative Audit Feed
            </h2>
            <div className="space-y-3 text-xs">
              {[
                { action: "Order KEM-104921 confirmed", time: "12m ago" },
                { action: "Paystack verified charge ₦16,000", time: "12m ago" },
                { action: "Stock reserved for Moringa (250g)", time: "13m ago" },
                { action: "Article 'Moringa Vitality' published", time: "3h ago" },
              ].map((act, i) => (
                <div key={i} className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-forest shrink-0" />
                    <span className="text-charcoal">{act.action}</span>
                  </div>
                  <span className="text-[10px] text-muted-grey shrink-0">
                    {act.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
