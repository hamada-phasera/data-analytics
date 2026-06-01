"use client";

import { useMemo } from "react";
import { useDataStore } from "@/store/dataStore";
import { KPICard } from "@/components/dashboard/KPICard";
import { BarChartView } from "@/components/charts/BarChartView";
import { LineChartView } from "@/components/charts/LineChartView";
import { PieChartView } from "@/components/charts/PieChartView";
import { AreaChartView } from "@/components/charts/AreaChartView";
import type { DashboardWidget } from "@/types/dashboard";
import type { ChartConfig } from "@/types/chart";
import type { KPIConfig } from "@/types/dashboard";
import { BarChart3 } from "lucide-react";

interface ChartWidgetProps {
  widget: DashboardWidget;
}

export function ChartWidget({ widget }: ChartWidgetProps) {
  const { datasets } = useDataStore();

  const activeDataset = useMemo(() => {
    if ("datasetId" in widget.config) {
      return datasets.find((d) => d.id === widget.config.datasetId);
    }
    return datasets[0];
  }, [datasets, widget.config]);

  const chartData = useMemo(() => {
    if (!activeDataset) return [];
    return activeDataset.rows;
  }, [activeDataset]);

  const numericColumns = useMemo(() => {
    if (!activeDataset) return [];
    return activeDataset.columns
      .filter((c) => c.type === "number")
      .map((c) => c.name);
  }, [activeDataset]);

  if (!activeDataset || chartData.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-text-tertiary">
        データがありません。データセットをインポートしてください。
      </div>
    );
  }

  // KPI type
  if (widget.type === "kpi") {
    const kpiConfig = widget.config as KPIConfig;
    const column = kpiConfig.column;
    const values = chartData
      .map((row) => Number(row[column]))
      .filter((v) => !isNaN(v));

    if (values.length === 0) {
      return (
        <div className="flex h-24 items-center justify-center text-sm text-text-tertiary">
          KPI データなし
        </div>
      );
    }

    const computeAggregation = (
      vals: number[],
      agg: KPIConfig["aggregation"],
    ): number => {
      switch (agg) {
        case "sum":
          return vals.reduce((a, b) => a + b, 0);
        case "avg":
          return vals.reduce((a, b) => a + b, 0) / vals.length;
        case "count":
          return vals.length;
        case "min":
          return Math.min(...vals);
        case "max":
          return Math.max(...vals);
        case "latest":
          return vals[vals.length - 1];
        default:
          return vals.reduce((a, b) => a + b, 0);
      }
    };

    const value = computeAggregation(values, kpiConfig.aggregation);

    let previousValue: number | undefined;
    if (kpiConfig.comparisonColumn) {
      const compValues = chartData
        .map((row) => Number(row[kpiConfig.comparisonColumn!]))
        .filter((v) => !isNaN(v));
      if (compValues.length > 0) {
        previousValue = computeAggregation(compValues, kpiConfig.aggregation);
      }
    }

    return (
      <KPICard
        label={kpiConfig.label}
        value={value}
        previousValue={previousValue}
        format={kpiConfig.format}
        sparklineData={values.slice(-12)}
        icon={<BarChart3 className="h-4 w-4" />}
      />
    );
  }

  // Chart types
  const chartConfig = widget.config as ChartConfig;
  const xKey = chartConfig.xAxis || activeDataset.columns[0]?.name || "";
  const yKeys = chartConfig.yAxis
    ? Array.isArray(chartConfig.yAxis)
      ? chartConfig.yAxis
      : [chartConfig.yAxis]
    : numericColumns.slice(0, 2);

  switch (chartConfig.type) {
    case "bar":
      return <BarChartView data={chartData} xKey={xKey} yKeys={yKeys} height={250} />;
    case "line":
      return <LineChartView data={chartData} xKey={xKey} yKeys={yKeys} height={250} />;
    case "pie": {
      const pieData = chartData.slice(0, 10).map((row) => ({
        name: String(row[xKey] ?? ""),
        value: Number(row[yKeys[0]] ?? 0),
      }));
      return <PieChartView data={pieData} height={250} />;
    }
    case "area":
      return <AreaChartView data={chartData} xKey={xKey} yKeys={yKeys} height={250} />;
    default:
      return <BarChartView data={chartData} xKey={xKey} yKeys={yKeys} height={250} />;
  }
}
