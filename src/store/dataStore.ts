import { create } from "zustand";
import { db } from "@/db";
import type { Dataset } from "@/types/dataset";

interface DataStore {
  datasets: Dataset[];
  activeDatasetId: string | null;
  isLoading: boolean;

  loadDatasets: () => Promise<void>;
  addDataset: (dataset: Dataset) => Promise<void>;
  removeDataset: (id: string) => Promise<void>;
  setActiveDataset: (id: string | null) => void;
  getActiveDataset: () => Dataset | undefined;
}

export const useDataStore = create<DataStore>((set, get) => ({
  datasets: [],
  activeDatasetId: null,
  isLoading: false,

  loadDatasets: async () => {
    set({ isLoading: true });
    const datasets = await db.datasets.orderBy("createdAt").reverse().toArray();
    set({ datasets, isLoading: false });
  },

  addDataset: async (dataset) => {
    await db.datasets.put(dataset);
    set((state) => ({
      datasets: [dataset, ...state.datasets],
      activeDatasetId: dataset.id,
    }));
  },

  removeDataset: async (id) => {
    await db.datasets.delete(id);
    set((state) => ({
      datasets: state.datasets.filter((d) => d.id !== id),
      activeDatasetId:
        state.activeDatasetId === id ? null : state.activeDatasetId,
    }));
  },

  setActiveDataset: (id) => set({ activeDatasetId: id }),

  getActiveDataset: () => {
    const { datasets, activeDatasetId } = get();
    return datasets.find((d) => d.id === activeDatasetId);
  },
}));
