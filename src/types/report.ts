import type { ChartConfig } from "./chart";

export type ReportSectionType = "text" | "chart" | "stats" | "table";

export interface TextSectionConfig {
  content: string;
}

export interface ChartSectionConfig {
  chartConfig: ChartConfig;
}

export interface StatsSectionConfig {
  datasetId: string;
  columns: string[];
}

export interface TableSectionConfig {
  datasetId: string;
  columns: string[];
  maxRows?: number;
}

export type ReportSectionConfig =
  | TextSectionConfig
  | ChartSectionConfig
  | StatsSectionConfig
  | TableSectionConfig;

export interface ReportSection {
  id: string;
  type: ReportSectionType;
  config: ReportSectionConfig;
  order: number;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  datasetId: string | null;
  sections: ReportSection[];
  createdAt: string;
  updatedAt: string;
}
