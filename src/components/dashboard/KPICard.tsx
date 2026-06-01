"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface KPICardProps {
  label: string;
  value: number;
  previousValue?: number;
  format?: "number" | "currency" | "percent";
  sparklineData?: number[];
  icon?: React.ReactNode;
}

export function KPICard({
  label,
  value,
  previousValue,
  format = "number",
  sparklineData,
  icon,
}: KPICardProps) {
  const change =
    previousValue != null && previousValue !== 0
      ? ((value - previousValue) / Math.abs(previousValue)) * 100
      : null;

  const trend =
    change === null ? "flat" : change > 0 ? "up" : change < 0 ? "down" : "flat";

  const formattedValue = (() => {
    switch (format) {
      case "currency":
        return `¥${formatNumber(value)}`;
      case "percent":
        return `${value.toFixed(1)}%`;
      default:
        return formatNumber(value);
    }
  })();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border-subtle bg-bg-secondary p-5"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {icon && (
              <div className="text-text-tertiary">{icon}</div>
            )}
            <p className="text-xs font-medium text-text-tertiary">{label}</p>
          </div>
          <p className="text-2xl font-bold text-text-primary">{formattedValue}</p>
          {change !== null && (
            <div className="flex items-center gap-1">
              {trend === "up" && (
                <TrendingUp className="h-3.5 w-3.5 text-success" />
              )}
              {trend === "down" && (
                <TrendingDown className="h-3.5 w-3.5 text-error" />
              )}
              {trend === "flat" && (
                <Minus className="h-3.5 w-3.5 text-text-muted" />
              )}
              <span
                className={cn(
                  "text-xs font-medium",
                  trend === "up" && "text-success",
                  trend === "down" && "text-error",
                  trend === "flat" && "text-text-muted",
                )}
              >
                {change > 0 ? "+" : ""}
                {change.toFixed(1)}%
              </span>
            </div>
          )}
        </div>

        {sparklineData && sparklineData.length > 1 && (
          <div className="h-12 w-20">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={sparklineData.map((v, i) => ({ i, v }))}
              >
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke={
                    trend === "up"
                      ? "var(--success)"
                      : trend === "down"
                        ? "var(--error)"
                        : "var(--text-muted)"
                  }
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </motion.div>
  );
}
