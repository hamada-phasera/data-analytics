export type ColumnType = "string" | "number" | "date" | "boolean";

export type DataSource = "csv" | "excel" | "manual" | "api";

export interface Column {
  id: string;
  name: string;
  type: ColumnType;
  originalName: string;
}

export interface Dataset {
  id: string;
  name: string;
  source: DataSource;
  columns: Column[];
  rows: Record<string, unknown>[];
  rowCount: number;
  createdAt: string;
  updatedAt: string;
}
