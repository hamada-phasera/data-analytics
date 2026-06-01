"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFilterStore } from "@/store/filterStore";
import {
  format,
  startOfDay,
  endOfDay,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
} from "date-fns";
import { ja } from "date-fns/locale";

interface QuickOption {
  label: string;
  getRange: () => { start: string; end: string };
}

const quickOptions: QuickOption[] = [
  {
    label: "今日",
    getRange: () => ({
      start: format(startOfDay(new Date()), "yyyy-MM-dd"),
      end: format(endOfDay(new Date()), "yyyy-MM-dd"),
    }),
  },
  {
    label: "過去7日",
    getRange: () => ({
      start: format(subDays(new Date(), 6), "yyyy-MM-dd"),
      end: format(new Date(), "yyyy-MM-dd"),
    }),
  },
  {
    label: "過去30日",
    getRange: () => ({
      start: format(subDays(new Date(), 29), "yyyy-MM-dd"),
      end: format(new Date(), "yyyy-MM-dd"),
    }),
  },
  {
    label: "今月",
    getRange: () => ({
      start: format(startOfMonth(new Date()), "yyyy-MM-dd"),
      end: format(endOfMonth(new Date()), "yyyy-MM-dd"),
    }),
  },
  {
    label: "先月",
    getRange: () => {
      const lastMonth = subMonths(new Date(), 1);
      return {
        start: format(startOfMonth(lastMonth), "yyyy-MM-dd"),
        end: format(endOfMonth(lastMonth), "yyyy-MM-dd"),
      };
    },
  },
];

export function DateRangePicker() {
  const { dateRange, setDateRange, clearDateRange } = useFilterStore();
  const [isOpen, setIsOpen] = useState(false);

  const hasValue = dateRange.start || dateRange.end;

  const displayLabel = hasValue
    ? `${dateRange.start ? format(new Date(dateRange.start), "M/d", { locale: ja }) : "..."} ~ ${dateRange.end ? format(new Date(dateRange.end), "M/d", { locale: ja }) : "..."}`
    : "日付範囲";

  const handleQuickSelect = (option: QuickOption) => {
    const range = option.getRange();
    setDateRange({ start: range.start, end: range.end });
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearDateRange();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-all duration-200",
          hasValue
            ? "border-accent/50 bg-accent/10 text-accent"
            : "border-border-default bg-bg-secondary text-text-secondary hover:border-border-hover",
        )}
      >
        <Calendar className="h-4 w-4" />
        <span>{displayLabel}</span>
        {hasValue ? (
          <button
            onClick={handleClear}
            className="ml-1 rounded-full p-0.5 hover:bg-accent/20"
          >
            <X className="h-3 w-3" />
          </button>
        ) : (
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform",
              isOpen && "rotate-180",
            )}
          />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-full z-50 mt-2 w-72 rounded-xl border border-border-subtle bg-bg-secondary p-4 shadow-xl"
            >
              {/* クイック選択 */}
              <div className="mb-4">
                <p className="mb-2 text-xs font-medium text-text-tertiary">
                  クイック選択
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {quickOptions.map((option) => (
                    <button
                      key={option.label}
                      onClick={() => handleQuickSelect(option)}
                      className="rounded-md border border-border-default bg-bg-tertiary px-2.5 py-1 text-xs text-text-secondary transition-colors hover:border-accent hover:text-accent"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* カスタム日付入力 */}
              <div className="space-y-3">
                <p className="text-xs font-medium text-text-tertiary">
                  カスタム範囲
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <label className="mb-1 block text-[10px] text-text-muted">
                      開始日
                    </label>
                    <input
                      type="date"
                      value={dateRange.start ?? ""}
                      onChange={(e) =>
                        setDateRange({
                          ...dateRange,
                          start: e.target.value || null,
                        })
                      }
                      className="w-full rounded-md border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                  <span className="mt-4 text-text-muted">~</span>
                  <div className="flex-1">
                    <label className="mb-1 block text-[10px] text-text-muted">
                      終了日
                    </label>
                    <input
                      type="date"
                      value={dateRange.end ?? ""}
                      onChange={(e) =>
                        setDateRange({
                          ...dateRange,
                          end: e.target.value || null,
                        })
                      }
                      className="w-full rounded-md border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>

              {/* クリアボタン */}
              {hasValue && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => {
                    clearDateRange();
                    setIsOpen(false);
                  }}
                  className="mt-3 w-full rounded-md border border-border-default py-1.5 text-xs text-text-muted transition-colors hover:text-text-secondary"
                >
                  日付範囲をクリア
                </motion.button>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
