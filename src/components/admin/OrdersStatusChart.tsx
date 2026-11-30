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

const statusData = [
  { status: "Confirmed", count: 28, fill: "#174B35" },
  { status: "Processing", count: 14, fill: "#26834A" },
  { status: "Shipped", count: 42, fill: "#3b82f6" },
  { status: "Delivered", count: 85, fill: "#103A2B" },
];

export function OrdersStatusChart() {
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={statusData}
          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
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
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#727970", fontSize: 11 }}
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
