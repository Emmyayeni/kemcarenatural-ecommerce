import { requireAdmin } from "@/lib/permissions";
import { formatPrice } from "@/lib/utils";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Calendar,
  ArrowUpRight,
  MapPin,
  PieChart,
} from "lucide-react";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { OrdersStatusChart } from "@/components/admin/OrdersStatusChart";

export const instant = false;

const regionalData = [
  { state: "Lagos Metro", percentage: 58, orders: 142, revenue: 312000000 },
  { state: "Abuja (FCT)", percentage: 22, orders: 54, revenue: 118800000 },
  { state: "Rivers (Port Harcourt)", percentage: 9, orders: 22, revenue: 48600000 },
  { state: "Oyo (Ibadan)", percentage: 6, orders: 15, revenue: 32400000 },
  { state: "Other Nigerian States", percentage: 5, orders: 12, revenue: 27000000 },
];

const categorySales = [
  { name: "Herbal Extracts & Powders", share: 42, units: 184, amount: 225000000 },
  { name: "Natural Wellness Teas", share: 26, units: 115, amount: 140000000 },
  { name: "Pure Botanical Oils", share: 18, units: 82, amount: 96000000 },
  { name: "Organic Body & Balms", share: 14, units: 64, amount: 77800000 },
];

export default async function AdminAnalyticsPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-border pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Executive Analytics
          </span>
          <h1 className="mt-1 text-2xl font-bold text-charcoal font-heading">
            Sales, Revenue & Growth Metrics
          </h1>
          <p className="text-xs text-muted-grey">
            Comprehensive business performance across sales channels, Nigerian regions, and botanical categories.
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
              {formatPrice(538800000)}
            </p>
            <p className="mt-1 flex items-center text-[11px] font-semibold text-emerald-700">
              <ArrowUpRight className="h-3 w-3 mr-0.5" />
              +18.4% vs previous 30d
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-muted-grey">
            <span className="text-xs font-medium">Average Order Value (AOV)</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage/60 text-forest">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal font-heading">
              {formatPrice(2200000)}
            </p>
            <p className="mt-1 flex items-center text-[11px] font-semibold text-emerald-700">
              <ArrowUpRight className="h-3 w-3 mr-0.5" />
              +6.2% basket expansion
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-light-border bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-muted-grey">
            <span className="text-xs font-medium">Checkout Conversion</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage/60 text-forest">
              <ShoppingCart className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal font-heading">
              3.85%
            </p>
            <p className="mt-1 flex items-center text-[11px] font-semibold text-emerald-700">
              <ArrowUpRight className="h-3 w-3 mr-0.5" />
              +0.6% checkout completion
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
              41.2%
            </p>
            <p className="mt-1 text-[11px] text-muted-grey">
              High botanical wellness loyalty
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
                Revenue Trajectory
              </h2>
              <p className="text-xs text-muted-grey">
                Daily settled income through Paystack & OPay
              </p>
            </div>
            <span className="text-xs font-bold text-forest">Verified In-Flow</span>
          </div>
          <RevenueChart />
        </div>

        {/* Fulfilment Distribution */}
        <div className="lg:col-span-4 rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-4">
          <div className="border-b border-light-border pb-3">
            <h2 className="text-base font-bold text-charcoal font-heading">
              Fulfilment Velocity
            </h2>
            <p className="text-xs text-muted-grey">
              Real-time packaging & dispatch queue
            </p>
          </div>
          <OrdersStatusChart />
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

          <div className="space-y-4">
            {regionalData.map((reg) => (
              <div key={reg.state} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-charcoal">{reg.state}</span>
                  <span className="text-forest font-bold">
                    {reg.percentage}% ({formatPrice(reg.revenue)})
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-cream">
                  <div
                    className="h-full rounded-full bg-forest transition-all"
                    style={{ width: `${reg.percentage}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-grey">
                  {reg.orders} verified orders dispatched
                </p>
              </div>
            ))}
          </div>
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

          <div className="space-y-4">
            {categorySales.map((cat) => (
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
                    {formatPrice(cat.amount)}
                  </p>
                  <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                    {cat.share}% share
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
