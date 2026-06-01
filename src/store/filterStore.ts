import { create } from "zustand";
import type { ColumnFilter, DateRange } from "@/types/filter";

interface FilterStore {
  dateRange: DateRange;
  columnFilters: ColumnFilter[];
  globalSearch: string;

  setDateRange: (range: DateRange) => void;
  clearDateRange: () => void;
  addColumnFilter: (filter: ColumnFilter) => void;
  updateColumnFilter: (index: number, filter: ColumnFilter) => void;
  removeColumnFilter: (column: string) => void;
  removeColumnFilterByIndex: (index: number) => void;
  setGlobalSearch: (search: string) => void;
  clearFilters: () => void;
  getActiveFilterCount: () => number;
}

export const useFilterStore = create<FilterStore>((set, get) => ({
  dateRange: { start: null, end: null },
  columnFilters: [],
  globalSearch: "",

  setDateRange: (dateRange) => set({ dateRange }),

  clearDateRange: () => set({ dateRange: { start: null, end: null } }),

  addColumnFilter: (filter) =>
    set((state) => ({
      columnFilters: [...state.columnFilters, filter],
    })),

  updateColumnFilter: (index, filter) =>
    set((state) => ({
      columnFilters: state.columnFilters.map((f, i) =>
        i === index ? filter : f,
      ),
    })),

  removeColumnFilter: (column) =>
    set((state) => ({
      columnFilters: state.columnFilters.filter((f) => f.column !== column),
    })),

  removeColumnFilterByIndex: (index) =>
    set((state) => ({
      columnFilters: state.columnFilters.filter((_, i) => i !== index),
    })),

  setGlobalSearch: (globalSearch) => set({ globalSearch }),

  clearFilters: () =>
    set({
      dateRange: { start: null, end: null },
      columnFilters: [],
      globalSearch: "",
    }),

  getActiveFilterCount: () => {
    const state = get();
    let count = 0;
    if (state.dateRange.start || state.dateRange.end) count++;
    count += state.columnFilters.length;
    if (state.globalSearch.trim()) count++;
    return count;
  },
}));
