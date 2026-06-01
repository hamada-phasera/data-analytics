"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { CHART_COLORS } from "@/types/chart";

interface PieChartViewProps {
  data: { name: string; value: number }[];
  height?: number;
  innerRadius?: number;
}

const tooltipStyle = {
  backgroundColor: "#1a1a24",
  border: "1px solid #2a2a3a",
  borderRadius: "8px",
  color: "#f0f0f5",
  fontSize: "12px",
};

export function PieChartView({
  data,
  height = 300,
  innerRadius = 60,
}: PieChartViewProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={innerRadius + 40}
          paddingAngle={2}
          dataKey="value"
          nameKey="name"
          stroke="none"
        >
          {data.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend
          wrapperStyle={{ color: "#a0a0b5", fontSize: 11 }}
          iconType="circle"
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
