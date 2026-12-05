import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import { getAdminDashboardStats } from "@/services/dashboard.service";
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Users,
  Calendar,
  MapPin,
  PieChart,
} from "lucide-react";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { OrdersStatusChart } from "@/components/admin/OrdersStatusChart";

export const instant = false;

export default async function AdminAnalyticsPage() {
  await requireAdmin();

  const stats = await getAdminDashboardStats().catch(() => ({
    grossRevenueKobo: 0,
    netSalesKobo: 0,
    last30DaysRevenueKobo: 0,
    last30DaysAovKobo: 0,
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Executive Analytics
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Sales, Revenue &amp; Growth Metrics
          </h1>
          <p className="text-xs text-muted-grey">
            Live business performance across sales channels, Nigerian regions, and botanical categories.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-light-border bg-white px-4 py-2 text-xs font-semibold text-charcoal shadow-2xs">
            <Calendar className="h-3.5 w-3.5 text-forest" />
            <span>Timeframe: Last 30 Days</span>
          </div>
        </div>
      </div>

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-muted-grey">
            <span className="text-xs font-medium">Gross Revenue (30d)</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage/60 text-forest">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal font-heading">
              {formatPrice(stats.last30DaysRevenueKobo)}
            </p>
            <p className="mt-1 text-[11px] font-medium text-muted-grey">
              All-time: {formatPrice(stats.grossRevenueKobo)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-muted-grey">
            <span className="text-xs font-medium">Average Order Value (30d)</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage/60 text-forest">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal font-heading">
              {formatPrice(stats.last30DaysAovKobo)}
            </p>
            <p className="mt-1 text-[11px] font-medium text-muted-grey">
              All-time AOV: {formatPrice(stats.averageOrderValueKobo)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-muted-grey">
            <span className="text-xs font-medium">Total Orders &amp; Units</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage/60 text-forest">
              <ShoppingCart className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal font-heading">
              {stats.totalOrders}
            </p>
            <p className="mt-1 text-[11px] font-medium text-muted-grey">
              {stats.unitsSold} botanical units sold
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-muted-grey">
            <span className="text-xs font-medium">Repeat Purchase Rate</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage/60 text-forest">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal font-heading">
              {stats.repeatCustomerPercent}%
            </p>
            <p className="mt-1 text-[11px] text-muted-grey">
              {stats.activeCustomers} registered customers
            </p>
          </div>
        </div>
      </div>

      {/* Primary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Performance Chart */}
        <div className="lg:col-span-8 rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-light-border pb-3">
            <div>
              <h2 className="text-base font-bold text-charcoal font-heading">
                Revenue Trajectory (Last 7 Days)
              </h2>
              <p className="text-xs text-muted-grey">
                Daily settled income through Paystack &amp; OPay
              </p>
            </div>
            <span className="text-xs font-bold text-forest">Live Neon DB</span>
          </div>
          <RevenueChart data={stats.dailyRevenue} />
        </div>

        {/* Fulfilment Distribution */}
        <div className="lg:col-span-4 rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
          <div className="border-b border-light-border pb-3">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Fulfilment Velocity
            </h2>
            <p className="text-xs text-muted-grey">
              Real-time packaging &amp; dispatch queue
            </p>
          </div>
          <OrdersStatusChart counts={stats.fulfillmentCounts} />
        </div>
      </div>

      {/* Regional Distribution & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Geographic Distribution across Nigeria */}
        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-5">
          <div className="flex items-center gap-2 border-b border-light-border pb-3">
            <MapPin className="h-4 w-4 text-forest" />
            <div>
              <h2 className="text-base font-bold text-charcoal font-heading">
                Regional Demand Across Nigeria
              </h2>
              <p className="text-xs text-muted-grey">
                Delivery destination breakdown by volume and total spend
              </p>
            </div>
          </div>

          {stats.regionalSales.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-grey">
              No order destinations recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {stats.regionalSales.map((reg) => (
                <div key={reg.state} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-charcoal">{reg.state}</span>
                    <span className="text-forest font-bold">
                      {reg.percentage}% ({formatPrice(reg.revenueKobo)})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-cream">
                    <div
                      className="h-full rounded-full bg-forest transition-all"
                      style={{ width: `${reg.percentage}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-grey">
                    {reg.orders} {reg.orders === 1 ? "order" : "orders"} recorded
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Contribution */}
        <div className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-5">
          <div className="flex items-center gap-2 border-b border-light-border pb-3">
            <PieChart className="h-4 w-4 text-forest" />
            <div>
              <h2 className="text-base font-bold text-charcoal font-heading">
                Revenue by Botanical Category
              </h2>
              <p className="text-xs text-muted-grey">
                Contribution to total gross margins
              </p>
            </div>
          </div>

          {stats.categorySales.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-grey">
              No category sales data recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {stats.categorySales.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center justify-between rounded-xl border border-light-border bg-cream/30 p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-charcoal font-heading">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-muted-grey">
                      {cat.units} packaged units sold
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-forest font-mono">
                      {formatPrice(cat.amountKobo)}
                    </p>
                    <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                      {cat.share}% share
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
