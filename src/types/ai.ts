import type { ChartConfig } from "./chart";
import type { AnomalyResult } from "./statistics";

export type AIResponseType =
  | "chart"
  | "insight"
  | "anomaly"
  | "prediction"
  | "table";

export interface PredictionResult {
  x: number;
  predicted: number;
  lower: number;
  upper: number;
}

export interface AIResponse {
  type: AIResponseType;
  text: string;
  chartConfig?: ChartConfig;
  data?: Record<string, unknown>[];
  anomalies?: AnomalyResult[];
  predictions?: PredictionResult[];
}

export interface AIQuery {
  id: string;
  query: string;
  datasetId: string;
  response: AIResponse | null;
  createdAt: string;
}
