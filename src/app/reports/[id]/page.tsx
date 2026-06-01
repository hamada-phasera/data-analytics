"use client";

import { useEffect, useState, useCallback, useRef, use } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Type,
  BarChart3,
  Calculator,
  Table,
  GripVertical,
  Download,
  Save,
  Check,
} from "lucide-react";
import { useReportStore } from "@/store/reportStore";
import { useDataStore } from "@/store/dataStore";
import type {
  ReportSection,
  ReportSectionType,
  TextSectionConfig,
  ChartSectionConfig,
  StatsSectionConfig,
  TableSectionConfig,
} from "@/types/report";
import type { ChartConfig } from "@/types/chart";
import type { Dataset } from "@/types/dataset";
import { BarChartView } from "@/components/charts/BarChartView";
import { LineChartView } from "@/components/charts/LineChartView";
import { PieChartView } from "@/components/charts/PieChartView";
import { AreaChartView } from "@/components/charts/AreaChartView";
import { computeDescriptiveStats } from "@/lib/statistics/descriptive";
import { formatNumber } from "@/lib/utils";
import Papa from "papaparse";

const SECTION_TYPES: { type: ReportSectionType; label: string; icon: React.ReactNode }[] = [
  { type: "text", label: "テキスト", icon: <Type className="h-4 w-4" /> },
  { type: "chart", label: "チャート", icon: <BarChart3 className="h-4 w-4" /> },
  { type: "stats", label: "統計", icon: <Calculator className="h-4 w-4" /> },
  { type: "table", label: "テーブル", icon: <Table className="h-4 w-4" /> },
];

export default function ReportEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const {
    reports,
    loadReports,
    updateReport,
    addSection,
    updateSection,
    removeSection,
    reorderSections,
  } = useReportStore();
  const { datasets, loadDatasets } = useDataStore();

  const [showAddMenu, setShowAddMenu] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const report = reports.find((r) => r.id === id);

  useEffect(() => {
    loadReports();
    loadDatasets();
  }, [loadReports, loadDatasets]);

  const triggerAutoSave = useCallback(() => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    setSaveStatus("saving");
    autoSaveTimer.current = setTimeout(() => {
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 1500);
    }, 500);
  }, []);

  const handleTitleChange = useCallback(
    async (title: string) => {
      await updateReport(id, { title });
      triggerAutoSave();
    },
    [id, updateReport, triggerAutoSave],
  );

  const handleDescriptionChange = useCallback(
    async (description: string) => {
      await updateReport(id, { description });
      triggerAutoSave();
    },
    [id, updateReport, triggerAutoSave],
  );

  const handleAddSection = async (type: ReportSectionType) => {
    let config: TextSectionConfig | ChartSectionConfig | StatsSectionConfig | TableSectionConfig;
    const dataset = datasets[0];

    switch (type) {
      case "text":
        config = { content: "" } satisfies TextSectionConfig;
        break;
      case "chart":
        config = {
          chartConfig: {
            id: crypto.randomUUID(),
            type: "bar",
            title: "チャート",
            datasetId: report?.datasetId ?? dataset?.id ?? "",
            xAxis: "",
            yAxis: [],
          },
        } satisfies ChartSectionConfig;
        break;
      case "stats":
        config = {
          datasetId: report?.datasetId ?? dataset?.id ?? "",
          columns: [],
        } satisfies StatsSectionConfig;
        break;
      case "table":
        config = {
          datasetId: report?.datasetId ?? dataset?.id ?? "",
          columns: [],
          maxRows: 20,
        } satisfies TableSectionConfig;
        break;
    }

    await addSection(id, { type, config });
    setShowAddMenu(false);
    triggerAutoSave();
  };

  const handleRemoveSection = async (sectionId: string) => {
    await removeSection(id, sectionId);
    triggerAutoSave();
  };

  const handleReorder = async (newOrder: ReportSection[]) => {
    const sectionIds = newOrder.map((s) => s.id);
    await reorderSections(id, sectionIds);
  };

  const handleCsvExport = () => {
    if (!report) return;
    const dataset = datasets.find((d) => d.id === report.datasetId);
    if (!dataset) return;
    const csv = Papa.unparse(dataset.rows as Record<string, unknown>[]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.title}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!report) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  const sortedSections = [...report.sections].sort((a, b) => a.order - b.order);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl space-y-6"
    >
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push("/reports")}
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          レポート一覧
        </button>
        <div className="flex items-center gap-2">
          {saveStatus === "saving" && (
            <span className="flex items-center gap-1 text-xs text-text-muted">
              <Save className="h-3.5 w-3.5 animate-pulse" />
              保存中...
            </span>
          )}
          {saveStatus === "saved" && (
            <span className="flex items-center gap-1 text-xs text-green-400">
              <Check className="h-3.5 w-3.5" />
              保存しました
            </span>
          )}
          {report.datasetId && (
            <button
              onClick={handleCsvExport}
              className="flex items-center gap-2 rounded-lg border border-border-default px-3 py-1.5 text-sm text-text-secondary transition-colors hover:border-accent hover:text-accent"
            >
              <Download className="h-4 w-4" />
              CSVエクスポート
            </button>
          )}
        </div>
      </div>

      {/* タイトル & 説明 */}
      <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-secondary p-5">
        <input
          type="text"
          value={report.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="レポートタイトル"
          className="w-full bg-transparent text-xl font-bold text-text-primary outline-none placeholder:text-text-muted"
        />
        <textarea
          value={report.description}
          onChange={(e) => handleDescriptionChange(e.target.value)}
          placeholder="レポートの説明を入力..."
          rows={2}
          className="w-full resize-none bg-transparent text-sm text-text-secondary outline-none placeholder:text-text-muted"
        />
      </div>

      {/* セクション一覧 */}
      {sortedSections.length > 0 && (
        <Reorder.Group
          axis="y"
          values={sortedSections}
          onReorder={handleReorder}
          className="space-y-4"
        >
          <AnimatePresence mode="popLayout">
            {sortedSections.map((section) => (
              <Reorder.Item
                key={section.id}
                value={section}
                className="group"
              >
                <div className="rounded-xl border border-border-subtle bg-bg-secondary p-5 transition-all hover:border-border-default">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 cursor-grab text-text-muted active:cursor-grabbing" />
                      <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
                        {section.type === "text" && "テキスト"}
                        {section.type === "chart" && "チャート"}
                        {section.type === "stats" && "統計"}
                        {section.type === "table" && "テーブル"}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveSection(section.id)}
                      className="rounded-lg p-1 text-text-muted opacity-0 transition-all hover:bg-error/10 hover:text-error group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <SectionRenderer
                    section={section}
                    datasets={datasets}
                    reportId={id}
                    updateSection={updateSection}
                    triggerAutoSave={triggerAutoSave}
                  />
                </div>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>
      )}

      {/* セクション追加ボタン */}
      <div className="relative">
        <button
          onClick={() => setShowAddMenu(!showAddMenu)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-default py-4 text-sm text-text-muted transition-colors hover:border-accent hover:text-accent"
        >
          <Plus className="h-4 w-4" />
          セクションを追加
        </button>

        <AnimatePresence>
          {showAddMenu && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute left-1/2 z-10 mt-2 -translate-x-1/2 rounded-xl border border-border-subtle bg-bg-secondary p-2 shadow-xl"
            >
              <div className="flex gap-2">
                {SECTION_TYPES.map(({ type, label, icon }) => (
                  <button
                    key={type}
                    onClick={() => handleAddSection(type)}
                    className="flex flex-col items-center gap-1.5 rounded-lg px-4 py-3 text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-accent"
                  >
                    {icon}
                    <span className="text-xs">{label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ========== セクションレンダラー ========== */

interface SectionRendererProps {
  section: ReportSection;
  datasets: Dataset[];
  reportId: string;
  updateSection: (
    reportId: string,
    sectionId: string,
    patch: Partial<ReportSection>,
  ) => Promise<void>;
  triggerAutoSave: () => void;
}

function SectionRenderer({
  section,
  datasets,
  reportId,
  updateSection,
  triggerAutoSave,
}: SectionRendererProps) {
  switch (section.type) {
    case "text":
      return (
        <TextSection
          section={section}
          reportId={reportId}
          updateSection={updateSection}
          triggerAutoSave={triggerAutoSave}
        />
      );
    case "chart":
      return (
        <ChartSection
          section={section}
          datasets={datasets}
          reportId={reportId}
          updateSection={updateSection}
          triggerAutoSave={triggerAutoSave}
        />
      );
    case "stats":
      return (
        <StatsSection
          section={section}
          datasets={datasets}
          reportId={reportId}
          updateSection={updateSection}
          triggerAutoSave={triggerAutoSave}
        />
      );
    case "table":
      return (
        <TableSection
          section={section}
          datasets={datasets}
          reportId={reportId}
          updateSection={updateSection}
          triggerAutoSave={triggerAutoSave}
        />
      );
    default:
      return null;
  }
}

/* --- テキストセクション --- */

function TextSection({
  section,
  reportId,
  updateSection,
  triggerAutoSave,
}: {
  section: ReportSection;
  reportId: string;
  updateSection: SectionRendererProps["updateSection"];
  triggerAutoSave: () => void;
}) {
  const config = section.config as TextSectionConfig;
  return (
    <textarea
      value={config.content}
      onChange={async (e) => {
        await updateSection(reportId, section.id, {
          config: { content: e.target.value } satisfies TextSectionConfig,
        });
        triggerAutoSave();
      }}
      placeholder="テキストを入力..."
      rows={4}
      className="w-full resize-y rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted transition-colors focus:border-accent"
    />
  );
}

/* --- チャートセクション --- */

function ChartSection({
  section,
  datasets,
  reportId,
  updateSection,
  triggerAutoSave,
}: {
  section: ReportSection;
  datasets: Dataset[];
  reportId: string;
  updateSection: SectionRendererProps["updateSection"];
  triggerAutoSave: () => void;
}) {
  const config = section.config as ChartSectionConfig;
  const chartConfig = config.chartConfig;
  const dataset = datasets.find((d) => d.id === chartConfig.datasetId);
  const columns = dataset?.columns ?? [];
  const numericColumns = columns.filter((c) => c.type === "number");
  const xAxis = chartConfig.xAxis ?? "";
  const yAxis = Array.isArray(chartConfig.yAxis)
    ? chartConfig.yAxis
    : chartConfig.yAxis
      ? [chartConfig.yAxis]
      : [];

  const updateChartConfig = async (patch: Partial<ChartConfig>) => {
    await updateSection(reportId, section.id, {
      config: {
        chartConfig: { ...chartConfig, ...patch },
      } satisfies ChartSectionConfig,
    });
    triggerAutoSave();
  };

  const renderChart = () => {
    if (!dataset || !xAxis || yAxis.length === 0) {
      return (
        <div className="flex h-48 items-center justify-center text-sm text-text-muted">
          チャート設定を完了してください
        </div>
      );
    }

    const data = dataset.rows as Record<string, unknown>[];
    switch (chartConfig.type) {
      case "bar":
        return <BarChartView data={data} xKey={xAxis} yKeys={yAxis} height={250} />;
      case "line":
        return <LineChartView data={data} xKey={xAxis} yKeys={yAxis} height={250} />;
      case "area":
        return <AreaChartView data={data} xKey={xAxis} yKeys={yAxis} height={250} />;
      case "pie": {
        const pieData = data.slice(0, 10).map((row) => ({
          name: String(row[xAxis] ?? ""),
          value: Number(row[yAxis[0]] ?? 0),
        }));
        return <PieChartView data={pieData} height={250} />;
      }
      default:
        return <BarChartView data={data} xKey={xAxis} yKeys={yAxis} height={250} />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="text-[10px] font-medium text-text-muted">タイプ</label>
          <select
            value={chartConfig.type}
            onChange={(e) => updateChartConfig({ type: e.target.value as ChartConfig["type"] })}
            className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value="bar">棒グラフ</option>
            <option value="line">折れ線</option>
            <option value="area">エリア</option>
            <option value="pie">円グラフ</option>
          </select>
        </div>
        <div>
          <label className="text-[10px] font-medium text-text-muted">データセット</label>
          <select
            value={chartConfig.datasetId}
            onChange={(e) => updateChartConfig({ datasetId: e.target.value })}
            className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value="">選択...</option>
            {datasets.map((ds) => (
              <option key={ds.id} value={ds.id}>
                {ds.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-medium text-text-muted">X軸</label>
          <select
            value={xAxis}
            onChange={(e) => updateChartConfig({ xAxis: e.target.value })}
            className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value="">選択...</option>
            {columns.map((col) => (
              <option key={col.id} value={col.name}>
                {col.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-medium text-text-muted">Y軸</label>
          <select
            value={yAxis[0] ?? ""}
            onChange={(e) => updateChartConfig({ yAxis: e.target.value ? [e.target.value] : [] })}
            className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value="">選択...</option>
            {numericColumns.map((col) => (
              <option key={col.id} value={col.name}>
                {col.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="rounded-lg bg-bg-tertiary p-3">{renderChart()}</div>
    </div>
  );
}

/* --- 統計セクション --- */

function StatsSection({
  section,
  datasets,
  reportId,
  updateSection,
  triggerAutoSave,
}: {
  section: ReportSection;
  datasets: Dataset[];
  reportId: string;
  updateSection: SectionRendererProps["updateSection"];
  triggerAutoSave: () => void;
}) {
  const config = section.config as StatsSectionConfig;
  const dataset = datasets.find((d) => d.id === config.datasetId);
  const numericColumns = dataset?.columns.filter((c) => c.type === "number") ?? [];

  const selectedColumn = config.columns[0] ?? "";

  const stats =
    dataset && selectedColumn
      ? computeDescriptiveStats(
          (dataset.rows as Record<string, unknown>[]).map((r) =>
            Number(r[selectedColumn] ?? 0),
          ),
        )
      : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] font-medium text-text-muted">データセット</label>
          <select
            value={config.datasetId}
            onChange={async (e) => {
              await updateSection(reportId, section.id, {
                config: { ...config, datasetId: e.target.value, columns: [] } satisfies StatsSectionConfig,
              });
              triggerAutoSave();
            }}
            className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value="">選択...</option>
            {datasets.map((ds) => (
              <option key={ds.id} value={ds.id}>
                {ds.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-medium text-text-muted">カラム</label>
          <select
            value={selectedColumn}
            onChange={async (e) => {
              await updateSection(reportId, section.id, {
                config: { ...config, columns: e.target.value ? [e.target.value] : [] } satisfies StatsSectionConfig,
              });
              triggerAutoSave();
            }}
            className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value="">選択...</option>
            {numericColumns.map((col) => (
              <option key={col.id} value={col.name}>
                {col.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {stats ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {[
            { label: "件数", value: formatNumber(stats.count) },
            { label: "平均", value: formatNumber(stats.mean, { maximumFractionDigits: 2 }) },
            { label: "中央値", value: formatNumber(stats.median, { maximumFractionDigits: 2 }) },
            { label: "最小", value: formatNumber(stats.min, { maximumFractionDigits: 2 }) },
            { label: "最大", value: formatNumber(stats.max, { maximumFractionDigits: 2 }) },
            { label: "標準偏差", value: formatNumber(stats.stdDev, { maximumFractionDigits: 2 }) },
            { label: "分散", value: formatNumber(stats.variance, { maximumFractionDigits: 2 }) },
            { label: "Q1", value: formatNumber(stats.q1, { maximumFractionDigits: 2 }) },
            { label: "Q3", value: formatNumber(stats.q3, { maximumFractionDigits: 2 }) },
            { label: "IQR", value: formatNumber(stats.iqr, { maximumFractionDigits: 2 }) },
            { label: "歪度", value: formatNumber(stats.skewness, { maximumFractionDigits: 3 }) },
            { label: "範囲", value: formatNumber(stats.range, { maximumFractionDigits: 2 }) },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-lg bg-bg-tertiary p-3 text-center"
            >
              <p className="text-[10px] text-text-muted">{label}</p>
              <p className="mt-1 text-sm font-semibold text-text-primary">{value}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-24 items-center justify-center text-sm text-text-muted">
          データセットとカラムを選択してください
        </div>
      )}
    </div>
  );
}

/* --- テーブルセクション --- */

function TableSection({
  section,
  datasets,
  reportId,
  updateSection,
  triggerAutoSave,
}: {
  section: ReportSection;
  datasets: Dataset[];
  reportId: string;
  updateSection: SectionRendererProps["updateSection"];
  triggerAutoSave: () => void;
}) {
  const config = section.config as TableSectionConfig;
  const dataset = datasets.find((d) => d.id === config.datasetId);
  const allColumns = dataset?.columns ?? [];

  const displayColumns =
    config.columns.length > 0
      ? config.columns
      : allColumns.map((c) => c.name);
  const maxRows = config.maxRows ?? 20;
  const rows = (dataset?.rows as Record<string, unknown>[] | undefined)?.slice(0, maxRows) ?? [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] font-medium text-text-muted">データセット</label>
          <select
            value={config.datasetId}
            onChange={async (e) => {
              await updateSection(reportId, section.id, {
                config: { ...config, datasetId: e.target.value, columns: [] } satisfies TableSectionConfig,
              });
              triggerAutoSave();
            }}
            className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          >
            <option value="">選択...</option>
            {datasets.map((ds) => (
              <option key={ds.id} value={ds.id}>
                {ds.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-medium text-text-muted">表示行数</label>
          <input
            type="number"
            value={maxRows}
            min={1}
            max={1000}
            onChange={async (e) => {
              await updateSection(reportId, section.id, {
                config: { ...config, maxRows: Number(e.target.value) } satisfies TableSectionConfig,
              });
              triggerAutoSave();
            }}
            className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-2 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
          />
        </div>
      </div>

      {dataset && rows.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-border-default">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border-default bg-bg-tertiary">
                {displayColumns.map((col) => (
                  <th
                    key={col}
                    className="px-3 py-2 text-left font-medium text-text-secondary"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-border-default last:border-b-0 hover:bg-bg-tertiary/50"
                >
                  {displayColumns.map((col) => (
                    <td
                      key={col}
                      className="px-3 py-1.5 text-text-primary"
                    >
                      {String(row[col] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex h-24 items-center justify-center text-sm text-text-muted">
          データセットを選択してください
        </div>
      )}
    </div>
  );
}
