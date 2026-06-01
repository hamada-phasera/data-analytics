import { create } from "zustand";
import { db } from "@/db";
import type { AIQuery, AIResponse } from "@/types/ai";
import { generateId } from "@/lib/utils";

interface AIStore {
  queries: AIQuery[];
  isQuerying: boolean;
  currentInsights: AIResponse[];

  submitQuery: (query: string, datasetId: string) => Promise<AIResponse | null>;
  loadQueryHistory: (datasetId: string) => Promise<void>;
  clearInsights: () => void;
}

export const useAIStore = create<AIStore>((set, get) => ({
  queries: [],
  isQuerying: false,
  currentInsights: [],

  submitQuery: async (query, datasetId) => {
    set({ isQuerying: true });
    const aiQuery: AIQuery = {
      id: generateId(),
      query,
      datasetId,
      response: null,
      createdAt: new Date().toISOString(),
    };

    try {
      const apiKey = typeof window !== "undefined" ? localStorage.getItem("gemini-api-key") : null;
      const res = await fetch("/api/ai/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "x-api-key": apiKey } : {}),
        },
        body: JSON.stringify({ query, datasetId }),
      });
      const data = await res.json();
      aiQuery.response = data as AIResponse;

      await db.queries.put(aiQuery);
      set((state) => ({
        queries: [aiQuery, ...state.queries],
        isQuerying: false,
        currentInsights:
          aiQuery.response?.type === "insight"
            ? [aiQuery.response, ...state.currentInsights]
            : state.currentInsights,
      }));
      return aiQuery.response;
    } catch {
      set({ isQuerying: false });
      return null;
    }
  },

  loadQueryHistory: async (datasetId) => {
    const queries = await db.queries
      .where("datasetId")
      .equals(datasetId)
      .reverse()
      .sortBy("createdAt");
    set({ queries });
  },

  clearInsights: () => set({ currentInsights: [] }),
}));
