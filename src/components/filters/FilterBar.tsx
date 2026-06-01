"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Filter,
  Plus,
  X,
  Search,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useFilterStore } from "@/store/filterStore";
import { useDataStore } from "@/store/dataStore";
import { DateRangePicker } from "./DateRangePicker";
import type { ColumnFilter } from "@/types/filter";

type FilterOperator = ColumnFilter["operator"];

const operatorLabels: Record<FilterOperator, string> = {
  eq: "=",
  neq: "!=",
  gt: ">",
  gte: ">=",
  lt: "<",
  lte: "<=",
  contains: "含む",
  in: "含む(複数)",
};

const operatorOptions: { value: FilterOperator; label: string }[] = [
  { value: "eq", label: "=" },
  { value: "neq", label: "!=" },
  { value: "gt", label: ">" },
  { value: "lt", label: "<" },
  { value: "gte", label: ">=" },
  { value: "lte", label: "<=" },
  { value: "contains", label: "含む" },
];

export function FilterBar() {
  const {
    columnFilters,
    globalSearch,
    addColumnFilter,
    updateColumnFilter,
    removeColumnFilterByIndex,
    setGlobalSearch,
    clearFilters,
    getActiveFilterCount,
  } = useFilterStore();
  const activeDataset = useDataStore((s) => s.getActiveDataset());
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const columns = activeDataset?.columns ?? [];
  const activeCount = getActiveFilterCount();

  const handleAddFilter = () => {
    if (columns.length === 0) return;
    addColumnFilter({
      column: columns[0].id,
      operator: "eq",
      value: "",
    });
  };

  const handleUpdateFilter = (
    index: number,
    field: keyof ColumnFilter,
    value: unknown,
  ) => {
    const current = columnFilters[index];
    updateColumnFilter(index, { ...current, [field]: value });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      {/* メインフィルタバー */}
      <div className="flex flex-wrap items-center gap-2">
        {/* フィルタアイコン + バッジ */}
        <div className="flex items-center gap-1.5">
          <Filter className="h-4 w-4 text-text-tertiary" />
          {activeCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[10px] font-bold text-white"
            >
              {activeCount}
            </motion.span>
          )}
        </div>

        {/* グローバル検索 */}
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition-all duration-200",
            isSearchFocused
              ? "border-accent bg-bg-primary w-64"
              : "border-border-default bg-bg-secondary w-48",
          )}
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-text-muted" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            placeholder="データを検索..."
            className="flex-1 bg-transparent text-xs text-text-primary placeholder:text-text-muted outline-none"
          />
          {globalSearch && (
            <button
              onClick={() => setGlobalSearch("")}
              className="rounded p-0.5 text-text-muted hover:text-text-secondary"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* 日付範囲ピッカー */}
        <DateRangePicker />

        {/* フィルタ追加ボタン */}
        <button
          onClick={handleAddFilter}
          disabled={columns.length === 0}
          className={cn(
            "flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-2 text-xs transition-all duration-200",
            columns.length > 0
              ? "border-border-default text-text-secondary hover:border-accent hover:text-accent"
              : "cursor-not-allowed border-border-subtle text-text-muted opacity-50",
          )}
        >
          <Plus className="h-3.5 w-3.5" />
          フィルタ追加
        </button>

        {/* リセットボタン */}
        <AnimatePresence>
          {activeCount > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={clearFilters}
              className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs text-text-muted transition-colors hover:bg-bg-hover hover:text-text-secondary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              リセット
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* カラムフィルタ行 */}
      <AnimatePresence mode="popLayout">
        {columnFilters.map((filter, index) => (
          <motion.div
            key={`filter-${index}`}
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2"
          >
            <div className="ml-6 flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-secondary p-1.5">
              {/* カラム選択 */}
              <select
                value={filter.column}
                onChange={(e) =>
                  handleUpdateFilter(index, "column", e.target.value)
                }
                className="rounded-md border-none bg-bg-tertiary px-2 py-1 text-xs text-text-primary outline-none focus:ring-1 focus:ring-accent"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>

              {/* 演算子選択 */}
              <select
                value={filter.operator}
                onChange={(e) =>
                  handleUpdateFilter(
                    index,
                    "operator",
                    e.target.value as FilterOperator,
                  )
                }
                className="rounded-md border-none bg-bg-tertiary px-2 py-1 text-xs text-text-primary outline-none focus:ring-1 focus:ring-accent"
              >
                {operatorOptions.map((op) => (
                  <option key={op.value} value={op.value}>
                    {op.label}
                  </option>
                ))}
              </select>

              {/* 値入力 */}
              <input
                type="text"
                value={String(filter.value ?? "")}
                onChange={(e) =>
                  handleUpdateFilter(index, "value", e.target.value)
                }
                placeholder="値を入力..."
                className="w-32 rounded-md border-none bg-bg-tertiary px-2 py-1 text-xs text-text-primary placeholder:text-text-muted outline-none focus:ring-1 focus:ring-accent"
              />

              {/* 削除ボタン */}
              <button
                onClick={() => removeColumnFilterByIndex(index)}
                className="rounded p-1 text-text-muted transition-colors hover:bg-bg-hover hover:text-error"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
