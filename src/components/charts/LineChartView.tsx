"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { CHART_COLORS } from "@/types/chart";

interface LineChartViewProps {
  data: Record<string, unknown>[];
  xKey: string;
  yKeys: string[];
  height?: number;
  showArea?: boolean;
}

const tooltipStyle = {
  backgroundColor: "#1a1a24",
  border: "1px solid #2a2a3a",
  borderRadius: "8px",
  color: "#f0f0f5",
  fontSize: "12px",
};

export function LineChartView({
  data,
  xKey,
  yKeys,
  height = 300,
}: LineChartViewProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart
        data={data}
        margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
      >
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
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={CHART_COLORS[i % CHART_COLORS.length]}
            strokeWidth={2}
            dot={{ r: 3, fill: CHART_COLORS[i % CHART_COLORS.length] }}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
