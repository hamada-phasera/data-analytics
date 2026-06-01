export type ChartType =
  | "bar"
  | "line"
  | "pie"
  | "area"
  | "scatter"
  | "heatmap"
  | "correlation";

export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
] as const;

export type ChartColorScheme = typeof CHART_COLORS;

export interface ChartConfig {
  id: string;
  type: ChartType;
  title: string;
  datasetId: string;
  xAxis?: string;
  yAxis?: string | string[];
  groupBy?: string;
  aggregation?: "sum" | "avg" | "count" | "min" | "max";
  colorScheme?: string[];
  showLegend?: boolean;
  showGrid?: boolean;
}
