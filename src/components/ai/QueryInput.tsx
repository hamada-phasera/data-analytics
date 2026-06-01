"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAIStore } from "@/store/aiStore";

interface QueryInputProps {
  datasetId: string;
  onResult?: () => void;
}

const suggestions = [
  "データの傾向を分析して",
  "異常値を検出して",
  "カラム間の相関を見せて",
  "要約統計を表示して",
];

export function QueryInput({ datasetId, onResult }: QueryInputProps) {
  const [query, setQuery] = useState("");
  const { submitQuery, isQuerying } = useAIStore();

  const handleSubmit = async (text: string) => {
    if (!text.trim() || isQuerying) return;
    await submitQuery(text.trim(), datasetId);
    setQuery("");
    onResult?.();
  };

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl border bg-bg-secondary p-3 transition-all",
          isQuerying ? "border-accent" : "border-border-default",
        )}
      >
        <Sparkles className="h-5 w-5 shrink-0 text-accent" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit(query)}
          placeholder="AIに質問する..."
          disabled={isQuerying}
          className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
        />
        <button
          onClick={() => handleSubmit(query)}
          disabled={!query.trim() || isQuerying}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
            query.trim() && !isQuerying
              ? "bg-accent text-white hover:bg-accent-hover"
              : "bg-bg-tertiary text-text-muted",
          )}
        >
          {isQuerying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {!isQuerying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-wrap gap-2"
          >
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => handleSubmit(s)}
                className="rounded-full border border-border-default bg-bg-tertiary px-3 py-1.5 text-xs text-text-secondary transition-colors hover:border-accent hover:text-accent"
              >
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
