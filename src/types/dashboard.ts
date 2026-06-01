import type { ChartConfig } from "./chart";

export type WidgetType = "kpi" | "chart" | "table" | "stats" | "ai-insight";

export interface WidgetPosition {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface KPIConfig {
  label: string;
  datasetId: string;
  column: string;
  aggregation: "sum" | "avg" | "count" | "min" | "max" | "latest";
  comparisonColumn?: string;
  format?: "number" | "currency" | "percent";
}

export interface TableConfig {
  datasetId: string;
  columns: string[];
  pageSize: number;
}

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  config: ChartConfig | KPIConfig | TableConfig;
  position: WidgetPosition;
}

export interface Dashboard {
  id: string;
  name: string;
  widgets: DashboardWidget[];
  createdAt: string;
  updatedAt: string;
}
