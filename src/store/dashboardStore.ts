import { create } from "zustand";
import { db } from "@/db";
import type { Dashboard, DashboardWidget } from "@/types/dashboard";
import { generateId } from "@/lib/utils";

interface DashboardStore {
  dashboards: Dashboard[];
  activeDashboardId: string | null;
  isLoading: boolean;

  loadDashboards: () => Promise<void>;
  createDashboard: (name: string) => Promise<Dashboard>;
  saveDashboard: (dashboard: Dashboard) => Promise<void>;
  deleteDashboard: (id: string) => Promise<void>;
  setActiveDashboard: (id: string | null) => void;
  getActiveDashboard: () => Dashboard | undefined;

  addWidget: (widget: DashboardWidget) => Promise<void>;
  updateWidget: (
    widgetId: string,
    patch: Partial<DashboardWidget>,
  ) => Promise<void>;
  removeWidget: (widgetId: string) => Promise<void>;
}

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  dashboards: [],
  activeDashboardId: null,
  isLoading: false,

  loadDashboards: async () => {
    set({ isLoading: true });
    const dashboards = await db.dashboards
      .orderBy("createdAt")
      .reverse()
      .toArray();
    set({ dashboards, isLoading: false });
    if (dashboards.length > 0 && !get().activeDashboardId) {
      set({ activeDashboardId: dashboards[0].id });
    }
  },

  createDashboard: async (name) => {
    const now = new Date().toISOString();
    const dashboard: Dashboard = {
      id: generateId(),
      name,
      widgets: [],
      createdAt: now,
      updatedAt: now,
    };
    await db.dashboards.put(dashboard);
    set((state) => ({
      dashboards: [dashboard, ...state.dashboards],
      activeDashboardId: dashboard.id,
    }));
    return dashboard;
  },

  saveDashboard: async (dashboard) => {
    const updated = { ...dashboard, updatedAt: new Date().toISOString() };
    await db.dashboards.put(updated);
    set((state) => ({
      dashboards: state.dashboards.map((d) =>
        d.id === updated.id ? updated : d,
      ),
    }));
  },

  deleteDashboard: async (id) => {
    await db.dashboards.delete(id);
    set((state) => ({
      dashboards: state.dashboards.filter((d) => d.id !== id),
      activeDashboardId:
        state.activeDashboardId === id ? null : state.activeDashboardId,
    }));
  },

  setActiveDashboard: (id) => set({ activeDashboardId: id }),

  getActiveDashboard: () => {
    const { dashboards, activeDashboardId } = get();
    return dashboards.find((d) => d.id === activeDashboardId);
  },

  addWidget: async (widget) => {
    const dashboard = get().getActiveDashboard();
    if (!dashboard) return;
    const updated = {
      ...dashboard,
      widgets: [...dashboard.widgets, widget],
      updatedAt: new Date().toISOString(),
    };
    await db.dashboards.put(updated);
    set((state) => ({
      dashboards: state.dashboards.map((d) =>
        d.id === updated.id ? updated : d,
      ),
    }));
  },

  updateWidget: async (widgetId, patch) => {
    const dashboard = get().getActiveDashboard();
    if (!dashboard) return;
    const updated = {
      ...dashboard,
      widgets: dashboard.widgets.map((w) =>
        w.id === widgetId ? { ...w, ...patch } : w,
      ),
      updatedAt: new Date().toISOString(),
    };
    await db.dashboards.put(updated);
    set((state) => ({
      dashboards: state.dashboards.map((d) =>
        d.id === updated.id ? updated : d,
      ),
    }));
  },

  removeWidget: async (widgetId) => {
    const dashboard = get().getActiveDashboard();
    if (!dashboard) return;
    const updated = {
      ...dashboard,
      widgets: dashboard.widgets.filter((w) => w.id !== widgetId),
      updatedAt: new Date().toISOString(),
    };
    await db.dashboards.put(updated);
    set((state) => ({
      dashboards: state.dashboards.map((d) =>
        d.id === updated.id ? updated : d,
      ),
    }));
  },
}));
