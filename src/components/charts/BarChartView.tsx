"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { CHART_COLORS } from "@/types/chart";

interface BarChartViewProps {
  data: Record<string, unknown>[];
  xKey: string;
  yKeys: string[];
  height?: number;
}

const tooltipStyle = {
  backgroundColor: "#1a1a24",
  border: "1px solid #2a2a3a",
  borderRadius: "8px",
  color: "#f0f0f5",
  fontSize: "12px",
};

export function BarChartView({
  data,
  xKey,
  yKeys,
  height = 300,
}: BarChartViewProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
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
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(99, 102, 241, 0.08)" }} />
        {yKeys.length > 1 && <Legend wrapperStyle={{ color: "#a0a0b5", fontSize: 11 }} />}
        {yKeys.map((key, i) => (
          <Bar
            key={key}
            dataKey={key}
            fill={CHART_COLORS[i % CHART_COLORS.length]}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
