"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  BarChart3,
  LineChart,
  PieChart,
  AreaChart,
  Activity,
} from "lucide-react";
import { cn, generateId } from "@/lib/utils";
import { useDataStore } from "@/store/dataStore";
import { useDashboardStore } from "@/store/dashboardStore";
import type { DashboardWidget } from "@/types/dashboard";
import type { ChartConfig, ChartType } from "@/types/chart";
import type { KPIConfig } from "@/types/dashboard";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type WidgetChartType = "kpi" | ChartType;

interface WidgetDialogProps {
  open: boolean;
  onClose: () => void;
  editingWidget?: DashboardWidget | null;
}

interface ChartOption {
  type: WidgetChartType;
  label: string;
  icon: React.ReactNode;
}

const chartOptions: ChartOption[] = [
  { type: "kpi", label: "KPI", icon: <Activity className="h-5 w-5" /> },
  { type: "bar", label: "棒グラフ", icon: <BarChart3 className="h-5 w-5" /> },
  { type: "line", label: "折れ線グラフ", icon: <LineChart className="h-5 w-5" /> },
  { type: "pie", label: "円グラフ", icon: <PieChart className="h-5 w-5" /> },
  { type: "area", label: "エリアチャート", icon: <AreaChart className="h-5 w-5" /> },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function WidgetDialog({ open, onClose, editingWidget }: WidgetDialogProps) {
  const { datasets } = useDataStore();
  const { addWidget, updateWidget } = useDashboardStore();

  const isEditing = !!editingWidget;

  // Form state
  const [title, setTitle] = useState("");
  const [chartType, setChartType] = useState<WidgetChartType>("bar");
  const [datasetId, setDatasetId] = useState("");
  const [xAxis, setXAxis] = useState("");
  const [yAxis, setYAxis] = useState<string[]>([]);

  // KPI specific
  const [aggregation, setAggregation] = useState<KPIConfig["aggregation"]>("sum");
  const [kpiFormat, setKpiFormat] = useState<KPIConfig["format"]>("number");

  // Populate form when editing
  useEffect(() => {
    if (editingWidget) {
      if (editingWidget.type === "kpi") {
        const cfg = editingWidget.config as KPIConfig;
        setTitle(cfg.label);
        setChartType("kpi");
        setDatasetId(cfg.datasetId);
        setXAxis("");
        setYAxis([cfg.column]);
        setAggregation(cfg.aggregation);
        setKpiFormat(cfg.format ?? "number");
      } else {
        const cfg = editingWidget.config as ChartConfig;
        setTitle(cfg.title);
        setChartType(cfg.type);
        setDatasetId(cfg.datasetId);
        setXAxis(cfg.xAxis ?? "");
        setYAxis(
          cfg.yAxis
            ? Array.isArray(cfg.yAxis)
              ? cfg.yAxis
              : [cfg.yAxis]
            : [],
        );
        setAggregation("sum");
        setKpiFormat("number");
      }
    } else {
      setTitle("");
      setChartType("bar");
      setDatasetId(datasets[0]?.id ?? "");
      setXAxis("");
      setYAxis([]);
      setAggregation("sum");
      setKpiFormat("number");
    }
  }, [editingWidget, open, datasets]);

  // Active dataset columns
  const activeDataset = useMemo(
    () => datasets.find((d) => d.id === datasetId),
    [datasets, datasetId],
  );

  const allColumns = useMemo(
    () => activeDataset?.columns.map((c) => c.name) ?? [],
    [activeDataset],
  );

  const numericColumns = useMemo(
    () =>
      activeDataset?.columns
        .filter((c) => c.type === "number")
        .map((c) => c.name) ?? [],
    [activeDataset],
  );

  // Auto-select first columns when dataset changes
  useEffect(() => {
    if (!activeDataset) return;
    if (!xAxis && allColumns.length > 0) {
      setXAxis(allColumns[0]);
    }
    if (yAxis.length === 0 && numericColumns.length > 0) {
      setYAxis([numericColumns[0]]);
    }
  }, [activeDataset, allColumns, numericColumns, xAxis, yAxis.length]);

  const handleYAxisToggle = useCallback(
    (col: string) => {
      setYAxis((prev) =>
        prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
      );
    },
    [],
  );

  const handleSubmit = useCallback(async () => {
    if (!title.trim()) return;

    if (chartType === "kpi") {
      const kpiConfig: KPIConfig = {
        label: title.trim(),
        datasetId,
        column: yAxis[0] ?? numericColumns[0] ?? "",
        aggregation,
        format: kpiFormat,
      };

      if (isEditing && editingWidget) {
        await updateWidget(editingWidget.id, {
          type: "kpi",
          config: kpiConfig,
        });
      } else {
        const widget: DashboardWidget = {
          id: generateId(),
          type: "kpi",
          config: kpiConfig,
          position: { x: 0, y: 0, w: 1, h: 1 },
        };
        await addWidget(widget);
      }
    } else {
      const chartConfig: ChartConfig = {
        id: isEditing && editingWidget
          ? (editingWidget.config as ChartConfig).id
          : generateId(),
        type: chartType as ChartType,
        title: title.trim(),
        datasetId,
        xAxis,
        yAxis,
      };

      if (isEditing && editingWidget) {
        await updateWidget(editingWidget.id, {
          type: "chart",
          config: chartConfig,
        });
      } else {
        const widget: DashboardWidget = {
          id: generateId(),
          type: "chart",
          config: chartConfig,
          position: { x: 0, y: 0, w: 1, h: 1 },
        };
        await addWidget(widget);
      }
    }

    onClose();
  }, [
    title,
    chartType,
    datasetId,
    xAxis,
    yAxis,
    aggregation,
    kpiFormat,
    isEditing,
    editingWidget,
    addWidget,
    updateWidget,
    onClose,
    numericColumns,
  ]);

  const canSubmit = useMemo(() => {
    if (!title.trim()) return false;
    if (!datasetId) return false;
    if (chartType === "kpi") {
      return yAxis.length > 0 || numericColumns.length > 0;
    }
    return xAxis !== "" && yAxis.length > 0;
  }, [title, datasetId, chartType, xAxis, yAxis, numericColumns]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Dialog */}
          <motion.div
            className="relative z-10 w-full max-w-lg rounded-2xl border border-border-subtle bg-bg-secondary shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
          >
            {/* Dialog header */}
            <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
              <h2 className="text-base font-semibold text-text-primary">
                {isEditing ? "ウィジェットを編集" : "ウィジェットを追加"}
              </h2>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-text-tertiary transition-colors hover:bg-bg-tertiary hover:text-text-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Dialog body */}
            <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
              {/* Title */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  タイトル
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ウィジェット名を入力"
                  className="w-full rounded-lg border border-border-subtle bg-bg-tertiary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-accent"
                />
              </div>

              {/* Chart type */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  チャートタイプ
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {chartOptions.map((opt) => (
                    <button
                      key={opt.type}
                      onClick={() => setChartType(opt.type)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs transition-all",
                        chartType === opt.type
                          ? "border-accent bg-accent-subtle text-accent"
                          : "border-border-subtle text-text-tertiary hover:border-border-default hover:text-text-secondary",
                      )}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Dataset selector */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                  データセット
                </label>
                {datasets.length === 0 ? (
                  <p className="text-xs text-text-muted">
                    データセットがありません。先にインポートしてください。
                  </p>
                ) : (
                  <select
                    value={datasetId}
                    onChange={(e) => {
                      setDatasetId(e.target.value);
                      setXAxis("");
                      setYAxis([]);
                    }}
                    className="w-full rounded-lg border border-border-subtle bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
                  >
                    {datasets.map((ds) => (
                      <option key={ds.id} value={ds.id}>
                        {ds.name} ({ds.rowCount}行)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* KPI-specific fields */}
              {chartType === "kpi" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                      集計カラム
                    </label>
                    <select
                      value={yAxis[0] ?? ""}
                      onChange={(e) => setYAxis([e.target.value])}
                      className="w-full rounded-lg border border-border-subtle bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
                    >
                      <option value="">選択してください</option>
                      {numericColumns.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                        集計方法
                      </label>
                      <select
                        value={aggregation}
                        onChange={(e) =>
                          setAggregation(
                            e.target.value as KPIConfig["aggregation"],
                          )
                        }
                        className="w-full rounded-lg border border-border-subtle bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
                      >
                        <option value="sum">合計</option>
                        <option value="avg">平均</option>
                        <option value="count">件数</option>
                        <option value="min">最小</option>
                        <option value="max">最大</option>
                        <option value="latest">最新</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                        表示形式
                      </label>
                      <select
                        value={kpiFormat}
                        onChange={(e) =>
                          setKpiFormat(e.target.value as KPIConfig["format"])
                        }
                        className="w-full rounded-lg border border-border-subtle bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
                      >
                        <option value="number">数値</option>
                        <option value="currency">通貨 (円)</option>
                        <option value="percent">パーセント</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* Chart-specific fields (X/Y axes) */}
              {chartType !== "kpi" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                      X軸 (カテゴリ)
                    </label>
                    <select
                      value={xAxis}
                      onChange={(e) => setXAxis(e.target.value)}
                      className="w-full rounded-lg border border-border-subtle bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
                    >
                      <option value="">選択してください</option>
                      {allColumns.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                      Y軸 (数値カラム)
                    </label>
                    {numericColumns.length === 0 ? (
                      <p className="text-xs text-text-muted">
                        数値カラムがありません
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {numericColumns.map((col) => (
                          <button
                            key={col}
                            onClick={() => handleYAxisToggle(col)}
                            className={cn(
                              "rounded-md border px-3 py-1.5 text-xs transition-all",
                              yAxis.includes(col)
                                ? "border-accent bg-accent-subtle text-accent"
                                : "border-border-subtle text-text-tertiary hover:border-border-default hover:text-text-secondary",
                            )}
                          >
                            {col}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Dialog footer */}
            <div className="flex items-center justify-end gap-3 border-t border-border-subtle px-6 py-4">
              <button
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary"
              >
                キャンセル
              </button>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={cn(
                  "rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors",
                  canSubmit
                    ? "bg-accent hover:bg-accent-hover"
                    : "cursor-not-allowed bg-accent/40",
                )}
              >
                {isEditing ? "更新" : "追加"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
