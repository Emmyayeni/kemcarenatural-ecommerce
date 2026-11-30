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

const data = [
  { name: "Nov 24", revenue: 85000 },
  { name: "Nov 25", revenue: 145000 },
  { name: "Nov 26", revenue: 210000 },
  { name: "Nov 27", revenue: 185000 },
  { name: "Nov 28", revenue: 320000 },
  { name: "Nov 29", revenue: 410000 },
  { name: "Nov 30", revenue: 495000 },
];

export function RevenueChart() {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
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
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#727970", fontSize: 11 }}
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
