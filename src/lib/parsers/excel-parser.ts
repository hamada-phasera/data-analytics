import * as XLSX from "xlsx";
import type { Column, ColumnType } from "@/types/dataset";
import { generateId } from "@/lib/utils";

function inferType(values: unknown[]): ColumnType {
  const sample = values.filter((v) => v != null && v !== "").slice(0, 100);
  if (sample.length === 0) return "string";

  if (sample.every((v) => typeof v === "number")) return "number";

  const dateCount = sample.filter((v) => {
    if (typeof v === "number") {
      return v > 25569 && v < 73050;
    }
    const d = new Date(String(v));
    return !isNaN(d.getTime()) && String(v).length > 4;
  }).length;
  if (dateCount / sample.length > 0.8) return "date";

  return "string";
}

export interface ParseResult {
  columns: Column[];
  rows: Record<string, unknown>[];
  rowCount: number;
  sheetNames: string[];
}

export async function parseExcel(
  file: File,
  sheetName?: string,
): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheetNames = workbook.SheetNames;
  const targetSheet = sheetName || sheetNames[0];
  const sheet = workbook.Sheets[targetSheet];

  if (!sheet) {
    throw new Error(`シート "${targetSheet}" が見つかりません`);
  }

  const rawData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: null,
  });

  if (rawData.length === 0) {
    throw new Error("シートにデータがありません");
  }

  const headers = Object.keys(rawData[0]);
  const columns: Column[] = headers.map((name) => {
    const values = rawData.map((row) => row[name]);
    return {
      id: generateId(),
      name,
      originalName: name,
      type: inferType(values),
    };
  });

  const rows = rawData.map((raw) => {
    const row: Record<string, unknown> = {};
    columns.forEach((col) => {
      const val = raw[col.originalName];
      if (col.type === "date" && val instanceof Date) {
        row[col.name] = val.toISOString();
      } else if (col.type === "number" && val != null) {
        row[col.name] = Number(val);
      } else {
        row[col.name] = val;
      }
    });
    return row;
  });

  return { columns, rows, rowCount: rows.length, sheetNames };
}
