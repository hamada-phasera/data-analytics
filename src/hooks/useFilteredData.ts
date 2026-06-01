"use client";

import { useMemo } from "react";
import { useFilterStore } from "@/store/filterStore";
import { useDataStore } from "@/store/dataStore";
import type { ColumnFilter } from "@/types/filter";

function matchesColumnFilter(
  row: Record<string, unknown>,
  filter: ColumnFilter,
): boolean {
  const cellValue = row[filter.column];
  const filterValue = filter.value;

  if (cellValue === null || cellValue === undefined) return false;

  switch (filter.operator) {
    case "eq":
      return String(cellValue) === String(filterValue);
    case "neq":
      return String(cellValue) !== String(filterValue);
    case "gt":
      return Number(cellValue) > Number(filterValue);
    case "gte":
      return Number(cellValue) >= Number(filterValue);
    case "lt":
      return Number(cellValue) < Number(filterValue);
    case "lte":
      return Number(cellValue) <= Number(filterValue);
    case "contains":
      return String(cellValue)
        .toLowerCase()
        .includes(String(filterValue).toLowerCase());
    case "in": {
      const values = String(filterValue)
        .split(",")
        .map((v) => v.trim().toLowerCase());
      return values.includes(String(cellValue).toLowerCase());
    }
    default:
      return true;
  }
}

function matchesGlobalSearch(
  row: Record<string, unknown>,
  search: string,
): boolean {
  const lowerSearch = search.toLowerCase();
  return Object.values(row).some((value) =>
    String(value ?? "")
      .toLowerCase()
      .includes(lowerSearch),
  );
}

function matchesDateRange(
  row: Record<string, unknown>,
  dateStart: string | null,
  dateEnd: string | null,
  dateColumns: string[],
): boolean {
  if (!dateStart && !dateEnd) return true;
  if (dateColumns.length === 0) return true;

  return dateColumns.some((colId) => {
    const cellValue = row[colId];
    if (!cellValue) return false;

    const cellDate = new Date(String(cellValue));
    if (isNaN(cellDate.getTime())) return false;

    const cellDateStr = cellDate.toISOString().split("T")[0];

    if (dateStart && cellDateStr < dateStart) return false;
    if (dateEnd && cellDateStr > dateEnd) return false;
    return true;
  });
}

export function useFilteredData() {
  const activeDataset = useDataStore((s) => s.getActiveDataset());
  const { dateRange, columnFilters, globalSearch } = useFilterStore();

  const filteredRows = useMemo(() => {
    if (!activeDataset) return [];

    const rows = activeDataset.rows;
    const dateColumns = activeDataset.columns
      .filter((col) => col.type === "date")
      .map((col) => col.id);

    return rows.filter((row) => {
      // 日付範囲フィルタ
      if (!matchesDateRange(row, dateRange.start, dateRange.end, dateColumns)) {
        return false;
      }

      // カラムフィルタ
      for (const filter of columnFilters) {
        if (
          filter.value !== "" &&
          filter.value !== null &&
          filter.value !== undefined
        ) {
          if (!matchesColumnFilter(row, filter)) return false;
        }
      }

      // グローバル検索
      if (globalSearch.trim()) {
        if (!matchesGlobalSearch(row, globalSearch.trim())) return false;
      }

      return true;
    });
  }, [activeDataset, dateRange, columnFilters, globalSearch]);

  return {
    rows: filteredRows,
    totalRows: activeDataset?.rows.length ?? 0,
    filteredCount: filteredRows.length,
    isFiltered:
      !!(dateRange.start || dateRange.end) ||
      columnFilters.length > 0 ||
      !!globalSearch.trim(),
    columns: activeDataset?.columns ?? [],
  };
}
