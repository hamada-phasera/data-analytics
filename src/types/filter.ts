export interface DateRange {
  start: string | null;
  end: string | null;
}

export interface ColumnFilter {
  column: string;
  operator: "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "contains" | "in";
  value: unknown;
}

export interface FilterState {
  dateRange: DateRange;
  columnFilters: ColumnFilter[];
  globalSearch: string;
}
