"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Database,
  Plus,
  ArrowRight,
  LayoutGrid,
  BarChart3,
} from "lucide-react";
import Link from "next/link";
import { useDataStore } from "@/store/dataStore";
import { useDashboardStore } from "@/store/dashboardStore";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { WidgetDialog } from "@/components/dashboard/WidgetDialog";
import type { DashboardWidget } from "@/types/dashboard";
import { generateId } from "@/lib/utils";
import type { ChartConfig } from "@/types/chart";
import type { KPIConfig } from "@/types/dashboard";

const containerVariants = {
  animate: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { datasets } = useDataStore();
  const {
    dashboards,
    activeDashboardId,
    loadDashboards,
    createDashboard,
    getActiveDashboard,
    isLoading,
  } = useDashboardStore();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWidget, setEditingWidget] = useState<DashboardWidget | null>(
    null,
  );
  const initializedRef = useRef(false);

  // Load dashboards on mount
  useEffect(() => {
    loadDashboards();
  }, [loadDashboards]);

  // Create default dashboard with default widgets on first visit when datasets exist
  useEffect(() => {
    if (initializedRef.current) return;
    if (isLoading) return;
    if (dashboards.length > 0) {
      initializedRef.current = true;
      return;
    }

    // Only auto-create when there's at least one dataset
    if (datasets.length === 0) return;

    initializedRef.current = true;
    const ds = datasets[0];

    const numericCols = ds.columns
      .filter((c) => c.type === "number")
      .map((c) => c.name);
    const firstCol = ds.columns[0]?.name ?? "";
    const firstNumeric = numericCols[0] ?? "";
    const secondNumeric = numericCols[1] ?? firstNumeric;

    const defaultWidgets: DashboardWidget[] = [];

    // KPI widget
    if (firstNumeric) {
      defaultWidgets.push({
        id: generateId(),
        type: "kpi",
        config: {
          label: `${firstNumeric} (合計)`,
          datasetId: ds.id,
          column: firstNumeric,
          aggregation: "sum",
          format: "number",
        } satisfies KPIConfig,
        position: { x: 0, y: 0, w: 1, h: 1 },
      });
    }

    // Bar chart
    if (firstCol && firstNumeric) {
      defaultWidgets.push({
        id: generateId(),
        type: "chart",
        config: {
          id: generateId(),
          type: "bar",
          title: `${firstNumeric} (棒グラフ)`,
          datasetId: ds.id,
          xAxis: firstCol,
          yAxis: [firstNumeric],
        } satisfies ChartConfig,
        position: { x: 1, y: 0, w: 1, h: 1 },
      });
    }

    // Line chart
    if (firstCol && secondNumeric) {
      defaultWidgets.push({
        id: generateId(),
        type: "chart",
        config: {
          id: generateId(),
          type: "line",
          title: `${secondNumeric} (折れ線)`,
          datasetId: ds.id,
          xAxis: firstCol,
          yAxis: [secondNumeric],
        } satisfies ChartConfig,
        position: { x: 2, y: 0, w: 1, h: 1 },
      });
    }

    // Area chart
    if (firstCol && numericCols.length >= 2) {
      defaultWidgets.push({
        id: generateId(),
        type: "chart",
        config: {
          id: generateId(),
          type: "area",
          title: "数値比較 (エリア)",
          datasetId: ds.id,
          xAxis: firstCol,
          yAxis: numericCols.slice(0, 2),
        } satisfies ChartConfig,
        position: { x: 0, y: 1, w: 1, h: 1 },
      });
    }

    // Pie chart
    if (firstCol && firstNumeric) {
      defaultWidgets.push({
        id: generateId(),
        type: "chart",
        config: {
          id: generateId(),
          type: "pie",
          title: `${firstNumeric} (構成比)`,
          datasetId: ds.id,
          xAxis: firstCol,
          yAxis: [firstNumeric],
        } satisfies ChartConfig,
        position: { x: 1, y: 1, w: 1, h: 1 },
      });
    }

    (async () => {
      const dashboard = await createDashboard("メインダッシュボード");
      const { saveDashboard } = useDashboardStore.getState();
      await saveDashboard({
        ...dashboard,
        widgets: defaultWidgets,
      });
    })();
  }, [
    dashboards.length,
    datasets,
    isLoading,
    createDashboard,
    loadDashboards,
  ]);

  const activeDashboard = useMemo(
    () => getActiveDashboard(),
    [getActiveDashboard, dashboards, activeDashboardId],
  );

  const widgets = activeDashboard?.widgets ?? [];

  const handleAddWidget = useCallback(() => {
    setEditingWidget(null);
    setDialogOpen(true);
  }, []);

  const handleEditWidget = useCallback((widget: DashboardWidget) => {
    setEditingWidget(widget);
    setDialogOpen(true);
  }, []);

  const handleDialogClose = useCallback(() => {
    setDialogOpen(false);
    setEditingWidget(null);
  }, []);

  // Ensure a dashboard exists when datasets are available
  const ensureDashboard = useCallback(async () => {
    if (dashboards.length === 0) {
      await createDashboard("メインダッシュボード");
    }
    setEditingWidget(null);
    setDialogOpen(true);
  }, [dashboards.length, createDashboard]);

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">
            ダッシュボード
          </h1>
          <p className="mt-1 text-sm text-text-tertiary">
            データ分析の概要と主要指標
          </p>
        </div>
        <div className="flex items-center gap-2">
          {datasets.length === 0 ? (
            <Link
              href="/import"
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              データを取り込む
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <button
              onClick={
                dashboards.length > 0 ? handleAddWidget : ensureDashboard
              }
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <Plus className="h-4 w-4" />
              ウィジェット追加
            </button>
          )}
        </div>
      </div>

      {/* Empty state: no datasets */}
      {datasets.length === 0 && (
        <motion.div
          variants={itemVariants}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-default bg-bg-secondary px-6 py-16"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-subtle">
            <Database className="h-7 w-7 text-accent" />
          </div>
          <h2 className="mb-2 text-base font-semibold text-text-primary">
            データセットがありません
          </h2>
          <p className="mb-6 max-w-sm text-center text-sm text-text-tertiary">
            CSV や Excel ファイルをインポートして、ダッシュボードにウィジェットを追加しましょう。
          </p>
          <Link
            href="/import"
            className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            データをインポート
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      )}

      {/* Empty state: datasets exist but no widgets */}
      {datasets.length > 0 && widgets.length === 0 && !isLoading && (
        <motion.div
          variants={itemVariants}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-default bg-bg-secondary px-6 py-16"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-subtle">
            <LayoutGrid className="h-7 w-7 text-accent" />
          </div>
          <h2 className="mb-2 text-base font-semibold text-text-primary">
            ウィジェットがありません
          </h2>
          <p className="mb-6 max-w-sm text-center text-sm text-text-tertiary">
            KPI カード、棒グラフ、折れ線グラフなどを追加してダッシュボードをカスタマイズできます。
          </p>
          <button
            onClick={
              dashboards.length > 0 ? handleAddWidget : ensureDashboard
            }
            className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" />
            ウィジェットを追加
          </button>
        </motion.div>
      )}

      {/* Widget grid */}
      {widgets.length > 0 && (
        <motion.div variants={itemVariants}>
          <DashboardGrid
            widgets={widgets}
            onEditWidget={handleEditWidget}
          />
        </motion.div>
      )}

      {/* Imported datasets list */}
      {datasets.length > 0 && (
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border-subtle bg-bg-secondary p-5"
        >
          <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-text-primary">
            <BarChart3 className="h-4 w-4 text-accent" />
            インポート済みデータセット
          </h3>
          <div className="space-y-2">
            {datasets.map((ds) => (
              <div
                key={ds.id}
                className="flex items-center justify-between rounded-lg bg-bg-tertiary p-3"
              >
                <div className="flex items-center gap-3">
                  <Database className="h-4 w-4 text-accent" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      {ds.name}
                    </p>
                    <p className="text-xs text-text-tertiary">
                      {ds.rowCount}行 x {ds.columns.length}列 | {ds.source}
                    </p>
                  </div>
                </div>
                <Link
                  href="/analysis"
                  onClick={() =>
                    useDataStore.getState().setActiveDataset(ds.id)
                  }
                  className="text-xs text-accent hover:text-accent-hover"
                >
                  分析する
                </Link>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Widget dialog */}
      <WidgetDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        editingWidget={editingWidget}
      />
    </motion.div>
  );
}
