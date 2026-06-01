import { create } from "zustand";
import { db } from "@/db";
import type { Report, ReportSection } from "@/types/report";
import { generateId } from "@/lib/utils";

interface ReportStore {
  reports: Report[];
  activeReportId: string | null;
  isLoading: boolean;

  loadReports: () => Promise<void>;
  createReport: (title: string, datasetId?: string | null) => Promise<Report>;
  updateReport: (id: string, patch: Partial<Report>) => Promise<void>;
  deleteReport: (id: string) => Promise<void>;
  setActiveReport: (id: string | null) => void;
  getActiveReport: () => Report | undefined;
  getReport: (id: string) => Report | undefined;

  addSection: (reportId: string, section: Omit<ReportSection, "id" | "order">) => Promise<void>;
  updateSection: (reportId: string, sectionId: string, patch: Partial<ReportSection>) => Promise<void>;
  removeSection: (reportId: string, sectionId: string) => Promise<void>;
  reorderSections: (reportId: string, sectionIds: string[]) => Promise<void>;
}

export const useReportStore = create<ReportStore>((set, get) => ({
  reports: [],
  activeReportId: null,
  isLoading: false,

  loadReports: async () => {
    set({ isLoading: true });
    const reports = await db.reports.orderBy("createdAt").reverse().toArray();
    set({ reports, isLoading: false });
  },

  createReport: async (title, datasetId = null) => {
    const now = new Date().toISOString();
    const report: Report = {
      id: generateId(),
      title,
      description: "",
      datasetId: datasetId ?? null,
      sections: [],
      createdAt: now,
      updatedAt: now,
    };
    await db.reports.put(report);
    set((state) => ({
      reports: [report, ...state.reports],
      activeReportId: report.id,
    }));
    return report;
  },

  updateReport: async (id, patch) => {
    const report = get().reports.find((r) => r.id === id);
    if (!report) return;
    const updated = { ...report, ...patch, updatedAt: new Date().toISOString() };
    await db.reports.put(updated);
    set((state) => ({
      reports: state.reports.map((r) => (r.id === id ? updated : r)),
    }));
  },

  deleteReport: async (id) => {
    await db.reports.delete(id);
    set((state) => ({
      reports: state.reports.filter((r) => r.id !== id),
      activeReportId: state.activeReportId === id ? null : state.activeReportId,
    }));
  },

  setActiveReport: (id) => set({ activeReportId: id }),

  getActiveReport: () => {
    const { reports, activeReportId } = get();
    return reports.find((r) => r.id === activeReportId);
  },

  getReport: (id) => {
    return get().reports.find((r) => r.id === id);
  },

  addSection: async (reportId, section) => {
    const report = get().reports.find((r) => r.id === reportId);
    if (!report) return;
    const newSection: ReportSection = {
      ...section,
      id: generateId(),
      order: report.sections.length,
    };
    const updated: Report = {
      ...report,
      sections: [...report.sections, newSection],
      updatedAt: new Date().toISOString(),
    };
    await db.reports.put(updated);
    set((state) => ({
      reports: state.reports.map((r) => (r.id === reportId ? updated : r)),
    }));
  },

  updateSection: async (reportId, sectionId, patch) => {
    const report = get().reports.find((r) => r.id === reportId);
    if (!report) return;
    const updated: Report = {
      ...report,
      sections: report.sections.map((s) =>
        s.id === sectionId ? { ...s, ...patch } : s,
      ),
      updatedAt: new Date().toISOString(),
    };
    await db.reports.put(updated);
    set((state) => ({
      reports: state.reports.map((r) => (r.id === reportId ? updated : r)),
    }));
  },

  removeSection: async (reportId, sectionId) => {
    const report = get().reports.find((r) => r.id === reportId);
    if (!report) return;
    const filtered = report.sections
      .filter((s) => s.id !== sectionId)
      .map((s, i) => ({ ...s, order: i }));
    const updated: Report = {
      ...report,
      sections: filtered,
      updatedAt: new Date().toISOString(),
    };
    await db.reports.put(updated);
    set((state) => ({
      reports: state.reports.map((r) => (r.id === reportId ? updated : r)),
    }));
  },

  reorderSections: async (reportId, sectionIds) => {
    const report = get().reports.find((r) => r.id === reportId);
    if (!report) return;
    const reordered = sectionIds
      .map((id, index) => {
        const section = report.sections.find((s) => s.id === id);
        return section ? { ...section, order: index } : null;
      })
      .filter((s): s is ReportSection => s !== null);
    const updated: Report = {
      ...report,
      sections: reordered,
      updatedAt: new Date().toISOString(),
    };
    await db.reports.put(updated);
    set((state) => ({
      reports: state.reports.map((r) => (r.id === reportId ? updated : r)),
    }));
  },
}));
