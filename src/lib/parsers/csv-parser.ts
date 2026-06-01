import Papa from "papaparse";
import type { Column, ColumnType } from "@/types/dataset";
import { generateId } from "@/lib/utils";

function inferColumnType(values: unknown[]): ColumnType {
  const sample = values.filter((v) => v != null && v !== "").slice(0, 100);
  if (sample.length === 0) return "string";

  const numericCount = sample.filter(
    (v) => !isNaN(Number(v)) && v !== "",
  ).length;
  if (numericCount / sample.length > 0.8) return "number";

  const dateCount = sample.filter((v) => {
    const d = new Date(String(v));
    return !isNaN(d.getTime()) && String(v).length > 4;
  }).length;
  if (dateCount / sample.length > 0.8) return "date";

  const boolCount = sample.filter((v) => {
    const s = String(v).toLowerCase();
    return ["true", "false", "yes", "no", "1", "0"].includes(s);
  }).length;
  if (boolCount / sample.length > 0.8) return "boolean";

  return "string";
}

function castValue(value: unknown, type: ColumnType): unknown {
  if (value == null || value === "") return null;
  switch (type) {
    case "number":
      return Number(value);
    case "date":
      return new Date(String(value)).toISOString();
    case "boolean": {
      const s = String(value).toLowerCase();
      return ["true", "yes", "1"].includes(s);
    }
    default:
      return String(value);
  }
}

export interface ParseResult {
  columns: Column[];
  rows: Record<string, unknown>[];
  rowCount: number;
}

export function parseCSV(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: (results) => {
        const headers = results.meta.fields || [];
        if (headers.length === 0) {
          reject(new Error("CSVにカラムが見つかりません"));
          return;
        }

        const rawRows = results.data as Record<string, unknown>[];

        const columns: Column[] = headers.map((name) => {
          const values = rawRows.map((row) => row[name]);
          return {
            id: generateId(),
            name,
            originalName: name,
            type: inferColumnType(values),
          };
        });

        const rows = rawRows.map((raw) => {
          const row: Record<string, unknown> = {};
          columns.forEach((col) => {
            row[col.name] = castValue(raw[col.originalName], col.type);
          });
          return row;
        });

        resolve({ columns, rows, rowCount: rows.length });
      },
      error: (error) => reject(error),
    });
  });
}
