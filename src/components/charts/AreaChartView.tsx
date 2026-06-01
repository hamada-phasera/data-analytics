"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { CHART_COLORS } from "@/types/chart";

interface AreaChartViewProps {
  data: Record<string, unknown>[];
  xKey: string;
  yKeys: string[];
  height?: number;
  stacked?: boolean;
}

const tooltipStyle = {
  backgroundColor: "#1a1a24",
  border: "1px solid #2a2a3a",
  borderRadius: "8px",
  color: "#f0f0f5",
  fontSize: "12px",
};

export function AreaChartView({
  data,
  xKey,
  yKeys,
  height = 300,
  stacked = false,
}: AreaChartViewProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart
        data={data}
        margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
      >
        <defs>
          {yKeys.map((key, i) => (
            <linearGradient
              key={key}
              id={`gradient-${key}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stopColor={CHART_COLORS[i % CHART_COLORS.length]}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={CHART_COLORS[i % CHART_COLORS.length]}
                stopOpacity={0}
              />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2a" />
        <XAxis
          dataKey={xKey}
          tick={{ fill: "#6b6b80", fontSize: 11 }}
          axisLine={{ stroke: "#2a2a3a" }}
          tickLine={{ stroke: "#2a2a3a" }}
        />
        <YAxis
          tick={{ fill: "#6b6b80", fontSize: 11 }}
          axisLine={{ stroke: "#2a2a3a" }}
          tickLine={{ stroke: "#2a2a3a" }}
        />
        <Tooltip contentStyle={tooltipStyle} />
        {yKeys.length > 1 && <Legend wrapperStyle={{ color: "#a0a0b5", fontSize: 11 }} />}
        {yKeys.map((key, i) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stroke={CHART_COLORS[i % CHART_COLORS.length]}
            strokeWidth={2}
            fill={`url(#gradient-${key})`}
            stackId={stacked ? "stack" : undefined}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
