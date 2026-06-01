"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { computeDescriptiveStats } from "@/lib/statistics/descriptive";
import { formatNumber } from "@/lib/utils";

interface StatsSummaryProps {
  data: Record<string, unknown>[];
  column: string;
}

const statLabels: Record<string, string> = {
  count: "件数",
  mean: "平均",
  median: "中央値",
  min: "最小",
  max: "最大",
  range: "範囲",
  stdDev: "標準偏差",
  variance: "分散",
  q1: "第1四分位",
  q3: "第3四分位",
  iqr: "四分位範囲",
  skewness: "歪度",
};

export function StatsSummary({ data, column }: StatsSummaryProps) {
  const stats = useMemo(() => {
    const values = data
      .map((row) => Number(row[column]))
      .filter((v) => !isNaN(v));
    return computeDescriptiveStats(values);
  }, [data, column]);

  const entries = Object.entries(statLabels);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-xl border border-border-subtle bg-bg-secondary p-5"
    >
      <h3 className="mb-4 text-sm font-medium text-text-primary">
        統計サマリー: {column}
      </h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {entries.map(([key, label]) => (
          <div
            key={key}
            className="rounded-lg bg-bg-tertiary p-3"
          >
            <p className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
              {label}
            </p>
            <p className="mt-1 text-sm font-semibold text-text-primary">
              {key === "count"
                ? stats[key as keyof typeof stats]
                : formatNumber(
                    stats[key as keyof typeof stats] as number,
                    { maximumFractionDigits: 3 },
                  )}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
