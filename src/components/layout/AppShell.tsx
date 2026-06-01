"use client";

import { useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useDataStore } from "@/store/dataStore";
import { useDashboardStore } from "@/store/dashboardStore";
import { AIAssistant } from "@/components/ai/AIAssistant";

export function AppShell({ children }: { children: React.ReactNode }) {
  const loadDatasets = useDataStore((s) => s.loadDatasets);
  const loadDashboards = useDashboardStore((s) => s.loadDashboards);

  useEffect(() => {
    loadDatasets();
    loadDashboards();
  }, [loadDatasets, loadDashboards]);

  return (
    <div className="flex min-h-screen bg-bg-primary">
      <Sidebar />
      <div className="flex flex-1 flex-col ml-[220px] transition-all duration-200">
        <TopBar />
        <main className="flex-1 p-6">{children}</main>
      </div>
      <AIAssistant />
    </div>
  );
}
