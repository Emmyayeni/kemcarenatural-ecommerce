"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { PackageCheck } from "lucide-react";

interface OrdersStatusChartProps {
  counts?: {
    confirmed: number;
    processing: number;
    shipped: number;
    delivered: number;
  };
}

export function OrdersStatusChart({ counts }: OrdersStatusChartProps) {
  const totalCount = counts
    ? counts.confirmed + counts.processing + counts.shipped + counts.delivered
    : 0;

  if (totalCount === 0) {
    return (
      <div className="flex h-[200px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-light-border bg-cream/30 px-4 text-center">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage text-forest">
          <PackageCheck className="h-4 w-4" />
        </span>
        <p className="mt-2.5 text-xs font-semibold text-charcoal">
          No orders in fulfillment yet
        </p>
        <p className="mt-0.5 text-[11px] text-muted-grey">
          Order stages will appear here as purchases are processed.
        </p>
      </div>
    );
  }

  const statusData = counts
    ? [
        { status: "Confirmed", count: counts.confirmed, fill: "#174B35" },
        { status: "Processing", count: counts.processing, fill: "#26834A" },
        { status: "Shipped", count: counts.shipped, fill: "#3b82f6" },
        { status: "Delivered", count: counts.delivered, fill: "#103A2B" },
      ]
    : [];

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={statusData}
          margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#e7eae4"
            vertical={false}
          />
          <XAxis
            dataKey="status"
            tickLine={false}
            axisLine={{ stroke: "#e7eae4" }}
            tick={{ fill: "#727970", fontSize: 11 }}
          />
          <YAxis
            allowDecimals={false}
            width={36}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#687067", fontSize: 11 }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="rounded-xl border border-light-border bg-white p-2.5 shadow-md">
                    <p className="text-[11px] font-semibold text-muted-grey">
                      {payload[0].payload.status}
                    </p>
                    <p className="text-xs font-bold text-charcoal font-heading">
                      {payload[0].value} orders
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
