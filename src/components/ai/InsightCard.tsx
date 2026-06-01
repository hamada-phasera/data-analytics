"use client";

import { motion } from "framer-motion";
import { Lightbulb, AlertTriangle, TrendingUp } from "lucide-react";
import type { AIResponse } from "@/types/ai";
import { cn } from "@/lib/utils";

interface InsightCardProps {
  response: AIResponse;
}

export function InsightCard({ response }: InsightCardProps) {
  const icon = (() => {
    switch (response.type) {
      case "anomaly":
        return <AlertTriangle className="h-4 w-4 text-warning" />;
      case "prediction":
        return <TrendingUp className="h-4 w-4 text-info" />;
      default:
        return <Lightbulb className="h-4 w-4 text-accent" />;
    }
  })();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-xl border p-4",
        response.type === "anomaly"
          ? "border-warning/30 bg-warning/5"
          : "border-border-subtle bg-bg-secondary",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{icon}</div>
        <div className="flex-1 space-y-2">
          <p className="text-sm leading-relaxed text-text-primary">
            {response.text}
          </p>
          {response.anomalies && response.anomalies.length > 0 && (
            <p className="text-xs text-text-tertiary">
              {response.anomalies.filter((a) => a.isAnomaly).length}件の異常値を検出
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
