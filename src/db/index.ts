import Dexie, { type EntityTable } from "dexie";
import type { Dataset } from "@/types/dataset";
import type { Dashboard } from "@/types/dashboard";
import type { AIQuery } from "@/types/ai";
import type { Report } from "@/types/report";

class AnalyticsDatabase extends Dexie {
  datasets!: EntityTable<Dataset, "id">;
  dashboards!: EntityTable<Dashboard, "id">;
  queries!: EntityTable<AIQuery, "id">;
  reports!: EntityTable<Report, "id">;

  constructor() {
    super("data-analytics-db");
    this.version(1).stores({
      datasets: "id, name, source, createdAt",
      dashboards: "id, name, createdAt",
      queries: "id, datasetId, createdAt",
      reports: "id, name, dashboardId, generatedAt",
    });
    this.version(2).stores({
      datasets: "id, name, source, createdAt",
      dashboards: "id, name, createdAt",
      queries: "id, datasetId, createdAt",
      reports: "id, title, datasetId, createdAt",
    });
  }
}

export const db = new AnalyticsDatabase();
