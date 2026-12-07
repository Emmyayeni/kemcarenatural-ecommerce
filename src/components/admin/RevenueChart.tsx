"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { TrendingUp } from "lucide-react";

interface RevenueChartProps {
  data?: Array<{
    name: string;
    revenue: number;
  }>;
}

export function RevenueChart({ data = [] }: RevenueChartProps) {
  const hasRevenue = data.some((d) => d.revenue > 0);

  if (data.length === 0 || !hasRevenue) {
    return (
      <div className="flex h-[280px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-light-border bg-cream/30 px-6 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage text-forest">
          <TrendingUp className="h-5 w-5" />
        </span>
        <p className="mt-3 text-xs font-semibold text-charcoal">
          No sales recorded yet
        </p>
        <p className="mt-1 max-w-xs text-[11px] text-muted-grey">
          Daily revenue will appear here once paid orders come in.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
        >
          <defs>
            <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#174B35" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#174B35" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#e7eae4"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={{ stroke: "#e7eae4" }}
            tick={{ fill: "#727970", fontSize: 11 }}
          />
          <YAxis
            width={48}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#687067", fontSize: 11 }}
            tickFormatter={(value) => `₦${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="rounded-xl border border-light-border bg-white p-3 shadow-md">
                    <p className="text-[11px] font-semibold text-muted-grey">
                      {payload[0].payload.name}
                    </p>
                    <p className="text-sm font-bold text-forest font-heading">
                      ₦{payload[0].value?.toLocaleString()}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#174B35"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#revenueGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
