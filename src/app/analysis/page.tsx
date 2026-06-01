"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useDataStore } from "@/store/dataStore";
import { ChartContainer } from "@/components/charts/ChartContainer";
import { BarChartView } from "@/components/charts/BarChartView";
import { LineChartView } from "@/components/charts/LineChartView";
import { PieChartView } from "@/components/charts/PieChartView";
import { AreaChartView } from "@/components/charts/AreaChartView";
import { StatsSummary } from "@/components/stats/StatsSummary";
import { QueryInput } from "@/components/ai/QueryInput";
import { InsightCard } from "@/components/ai/InsightCard";
import { useAIStore } from "@/store/aiStore";
import { ScatterPlotView } from "@/components/charts/ScatterPlotView";
import { HeatmapView } from "@/components/charts/HeatmapView";
import { CorrelationMatrix } from "@/components/charts/CorrelationMatrix";
import { BarChart3, LineChart as LineChartIcon, PieChart, TrendingUp, AlertCircle, ScatterChart, Grid3x3, GitCompareArrows } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChartType } from "@/types/chart";

const chartTypes: { type: ChartType; label: string; icon: React.ReactNode }[] = [
  { type: "bar", label: "棒グラフ", icon: <BarChart3 className="h-4 w-4" /> },
  { type: "line", label: "折れ線", icon: <LineChartIcon className="h-4 w-4" /> },
  { type: "pie", label: "円グラフ", icon: <PieChart className="h-4 w-4" /> },
  { type: "area", label: "エリア", icon: <TrendingUp className="h-4 w-4" /> },
  { type: "scatter", label: "散布図", icon: <ScatterChart className="h-4 w-4" /> },
  { type: "heatmap", label: "ヒートマップ", icon: <Grid3x3 className="h-4 w-4" /> },
  { type: "correlation", label: "相関行列", icon: <GitCompareArrows className="h-4 w-4" /> },
];

export default function AnalysisPage() {
  const { datasets, activeDatasetId, setActiveDataset } = useDataStore();
  const { queries } = useAIStore();
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [selectedXAxis, setSelectedXAxis] = useState<string>("");
  const [selectedYAxes, setSelectedYAxes] = useState<string[]>([]);
  const [selectedStatColumn, setSelectedStatColumn] = useState<string>("");
  const [scatterXCol, setScatterXCol] = useState<string>("");
  const [scatterYCol, setScatterYCol] = useState<string>("");
  const [scatterGroupBy, setScatterGroupBy] = useState<string>("");

  const activeDataset = datasets.find((d) => d.id === activeDatasetId);

  const numericColumns = useMemo(
    () =>
      activeDataset?.columns.filter((c) => c.type === "number").map((c) => c.name) || [],
    [activeDataset],
  );

  const allColumns = useMemo(
    () => activeDataset?.columns.map((c) => c.name) || [],
    [activeDataset],
  );

  const pieData = useMemo(() => {
    if (!activeDataset || !selectedXAxis || selectedYAxes.length === 0) return [];
    const col = selectedYAxes[0];
    const grouped: Record<string, number> = {};
    activeDataset.rows.forEach((row) => {
      const key = String(row[selectedXAxis] || "不明");
      grouped[key] = (grouped[key] || 0) + Number(row[col] || 0);
    });
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [activeDataset, selectedXAxis, selectedYAxes]);

  const heatmapData = useMemo(() => {
    if (!activeDataset || !selectedXAxis || selectedYAxes.length === 0) return [];
    const grouped: Record<string, Record<string, number>> = {};
    activeDataset.rows.forEach((row) => {
      const rowKey = String(row[selectedXAxis] || "不明");
      if (!grouped[rowKey]) grouped[rowKey] = {};
      selectedYAxes.forEach((yCol) => {
        const val = Number(row[yCol] || 0);
        grouped[rowKey][yCol] = (grouped[rowKey][yCol] || 0) + val;
      });
    });
    return Object.entries(grouped)
      .slice(0, 20)
      .map(([id, values]) => ({
        id,
        data: selectedYAxes.map((yCol) => ({
          x: yCol,
          y: values[yCol] || 0,
        })),
      }));
  }, [activeDataset, selectedXAxis, selectedYAxes]);

  if (!activeDataset) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20"
      >
        <AlertCircle className="h-12 w-12 text-text-muted" />
        <h2 className="mt-4 text-lg font-medium text-text-primary">
          データセットが選択されていません
        </h2>
        <p className="mt-2 text-sm text-text-tertiary">
          データ取込ページからデータをインポートしてください
        </p>
        {datasets.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {datasets.map((ds) => (
              <button
                key={ds.id}
                onClick={() => setActiveDataset(ds.id)}
                className="rounded-lg border border-border-default bg-bg-secondary px-4 py-2 text-sm text-text-secondary transition-colors hover:border-accent hover:text-accent"
              >
                {ds.name}
              </button>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">分析</h1>
          <p className="mt-1 text-sm text-text-tertiary">
            {activeDataset.name} - {activeDataset.rowCount}行 x{" "}
            {activeDataset.columns.length}列
          </p>
        </div>
        <select
          value={activeDatasetId || ""}
          onChange={(e) => setActiveDataset(e.target.value)}
          className="rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none"
        >
          {datasets.map((ds) => (
            <option key={ds.id} value={ds.id}>
              {ds.name}
            </option>
          ))}
        </select>
      </div>

      <QueryInput datasetId={activeDataset.id} />

      {queries
        .filter((q) => q.response)
        .slice(0, 3)
        .map((q) => (
          <InsightCard key={q.id} response={q.response!} />
        ))}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-1">
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
            <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-tertiary">
              チャートタイプ
            </h3>
            <div className="space-y-1">
              {chartTypes.map((ct) => (
                <button
                  key={ct.type}
                  onClick={() => setChartType(ct.type)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                    chartType === ct.type
                      ? "bg-accent-subtle text-accent"
                      : "text-text-secondary hover:bg-bg-hover",
                  )}
                >
                  {ct.icon}
                  {ct.label}
                </button>
              ))}
            </div>
          </div>

          {chartType === "scatter" ? (
            <>
              <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                  X軸 (数値)
                </h3>
                <select
                  value={scatterXCol}
                  onChange={(e) => setScatterXCol(e.target.value)}
                  className="w-full rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none"
                >
                  <option value="">カラムを選択</option>
                  {numericColumns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                  Y軸 (数値)
                </h3>
                <select
                  value={scatterYCol}
                  onChange={(e) => setScatterYCol(e.target.value)}
                  className="w-full rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none"
                >
                  <option value="">カラムを選択</option>
                  {numericColumns.filter((c) => c !== scatterXCol).map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                  グループ化 (任意)
                </h3>
                <select
                  value={scatterGroupBy}
                  onChange={(e) => setScatterGroupBy(e.target.value)}
                  className="w-full rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none"
                >
                  <option value="">なし</option>
                  {allColumns.filter((c) => c !== scatterXCol && c !== scatterYCol).map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : chartType === "correlation" ? (
            <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                対象カラム
              </h3>
              <p className="mb-2 text-xs text-text-tertiary">
                全ての数値カラム ({numericColumns.length}列) の相関を自動計算します
              </p>
              <div className="space-y-1">
                {numericColumns.map((col) => (
                  <div
                    key={col}
                    className="rounded-lg px-3 py-1.5 text-sm text-text-secondary"
                  >
                    {col}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                  X軸
                </h3>
                <select
                  value={selectedXAxis}
                  onChange={(e) => setSelectedXAxis(e.target.value)}
                  className="w-full rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none"
                >
                  <option value="">カラムを選択</option>
                  {allColumns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4">
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                  Y軸 (数値カラム)
                </h3>
                <div className="space-y-1">
                  {numericColumns.map((col) => (
                    <label
                      key={col}
                      className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-text-secondary hover:bg-bg-hover"
                    >
                      <input
                        type="checkbox"
                        checked={selectedYAxes.includes(col)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedYAxes([...selectedYAxes, col]);
                          } else {
                            setSelectedYAxes(selectedYAxes.filter((c) => c !== col));
                          }
                        }}
                        className="rounded border-border-default accent-accent"
                      />
                      {col}
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="space-y-6 lg:col-span-3">
          {chartType === "scatter" && scatterXCol && scatterYCol && (
            <ChartContainer
              title={`${scatterXCol} vs ${scatterYCol}`}
              subtitle="散布図"
            >
              <ScatterPlotView
                data={activeDataset.rows}
                xColumn={scatterXCol}
                yColumn={scatterYCol}
                groupBy={scatterGroupBy || undefined}
                height={400}
              />
            </ChartContainer>
          )}

          {chartType === "correlation" && numericColumns.length >= 2 && (
            <ChartContainer
              title="相関行列"
              subtitle={`${numericColumns.length}個の数値カラム`}
            >
              <CorrelationMatrix
                data={activeDataset.rows}
                numericColumns={numericColumns}
                height={Math.max(400, numericColumns.length * 50)}
              />
            </ChartContainer>
          )}

          {chartType === "heatmap" && selectedXAxis && selectedYAxes.length > 0 && (
            <ChartContainer
              title={`${selectedYAxes.join(", ")} by ${selectedXAxis}`}
              subtitle="ヒートマップ"
            >
              <HeatmapView
                data={heatmapData}
                height={Math.max(350, heatmapData.length * 30)}
              />
            </ChartContainer>
          )}

          {(chartType === "bar" || chartType === "line" || chartType === "pie" || chartType === "area") &&
            selectedXAxis && selectedYAxes.length > 0 && (
            <ChartContainer
              title={`${selectedYAxes.join(", ")} by ${selectedXAxis}`}
              subtitle={chartTypes.find((c) => c.type === chartType)?.label}
            >
              {chartType === "bar" && (
                <BarChartView
                  data={activeDataset.rows}
                  xKey={selectedXAxis}
                  yKeys={selectedYAxes}
                  height={350}
                />
              )}
              {chartType === "line" && (
                <LineChartView
                  data={activeDataset.rows}
                  xKey={selectedXAxis}
                  yKeys={selectedYAxes}
                  height={350}
                />
              )}
              {chartType === "pie" && (
                <PieChartView data={pieData} height={350} />
              )}
              {chartType === "area" && (
                <AreaChartView
                  data={activeDataset.rows}
                  xKey={selectedXAxis}
                  yKeys={selectedYAxes}
                  height={350}
                />
              )}
            </ChartContainer>
          )}

          {chartType === "scatter" && (!scatterXCol || !scatterYCol) && (
            <div className="flex items-center justify-center rounded-xl border border-dashed border-border-default bg-bg-secondary p-16 text-center">
              <div>
                <ScatterChart className="mx-auto h-10 w-10 text-text-muted" />
                <p className="mt-3 text-sm text-text-tertiary">
                  左のパネルからX軸とY軸の数値カラムを選択してください
                </p>
              </div>
            </div>
          )}

          {chartType === "correlation" && numericColumns.length < 2 && (
            <div className="flex items-center justify-center rounded-xl border border-dashed border-border-default bg-bg-secondary p-16 text-center">
              <div>
                <GitCompareArrows className="mx-auto h-10 w-10 text-text-muted" />
                <p className="mt-3 text-sm text-text-tertiary">
                  相関行列の表示には2つ以上の数値カラムが必要です
                </p>
              </div>
            </div>
          )}

          {(chartType === "bar" || chartType === "line" || chartType === "pie" || chartType === "area" || chartType === "heatmap") &&
            !selectedXAxis && (
            <div className="flex items-center justify-center rounded-xl border border-dashed border-border-default bg-bg-secondary p-16 text-center">
              <div>
                <BarChart3 className="mx-auto h-10 w-10 text-text-muted" />
                <p className="mt-3 text-sm text-text-tertiary">
                  左のパネルからX軸とY軸を選択してチャートを生成してください
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-medium text-text-primary">統計分析</h2>
        <select
          value={selectedStatColumn}
          onChange={(e) => setSelectedStatColumn(e.target.value)}
          className="rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none"
        >
          <option value="">数値カラムを選択</option>
          {numericColumns.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>

        {selectedStatColumn && (
          <StatsSummary data={activeDataset.rows} column={selectedStatColumn} />
        )}
      </div>
    </motion.div>
  );
}
