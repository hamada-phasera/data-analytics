"use client";

import { useState } from "react";
import { Search, Sparkles, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAIStore } from "@/store/aiStore";
import { useDataStore } from "@/store/dataStore";

export function TopBar() {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const { submitQuery, isQuerying } = useAIStore();
  const { activeDatasetId } = useDataStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || !activeDatasetId) return;
    await submitQuery(query.trim(), activeDatasetId);
    setQuery("");
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-subtle bg-bg-secondary/80 px-6 backdrop-blur-md">
      <form onSubmit={handleSubmit} className="flex-1 max-w-xl">
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-all duration-200",
            isFocused
              ? "border-accent bg-bg-primary"
              : "border-border-default bg-bg-tertiary",
          )}
        >
          {activeDatasetId ? (
            <Sparkles className="h-4 w-4 shrink-0 text-accent" />
          ) : (
            <Search className="h-4 w-4 shrink-0 text-text-muted" />
          )}
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={
              activeDatasetId
                ? "AIに質問する... (例: 売上トレンドを見せて)"
                : "データセットを選択してAIに質問..."
            }
            disabled={isQuerying}
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none disabled:opacity-50"
          />
          {isQuerying && (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          )}
        </div>
      </form>

      <div className="flex items-center gap-2 ml-4">
        <button className="relative flex h-8 w-8 items-center justify-center rounded-lg text-text-tertiary transition-colors hover:bg-bg-hover hover:text-text-secondary">
          <Bell className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
