"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Save,
  Key,
  Palette,
  Database,
  Download,
  Upload,
  Moon,
  Sun,
  Check,
} from "lucide-react";
import { db } from "@/db";
import { useDataStore } from "@/store/dataStore";

export default function SettingsPage() {
  // --- Gemini API Key (既存ロジックを維持) ---
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem("gemini-api-key", apiKey);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  // --- ダークモード ---
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("dark-mode");
    if (stored !== null) {
      setDarkMode(stored === "true");
    } else {
      setDarkMode(document.documentElement.classList.contains("dark"));
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("dark-mode", String(darkMode));
  }, [darkMode]);

  // --- データエクスポート / インポート ---
  const { loadDatasets } = useDataStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");

  const handleExportData = useCallback(async () => {
    const datasets = await db.datasets.toArray();
    const blob = new Blob([JSON.stringify(datasets, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `data-analytics-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImportData = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (!Array.isArray(data)) {
          throw new Error("Invalid format");
        }

        for (const dataset of data) {
          if (dataset.id && dataset.name && dataset.rows) {
            await db.datasets.put(dataset);
          }
        }

        await loadDatasets();
        setImportStatus("success");
        setTimeout(() => setImportStatus("idle"), 2000);
      } catch {
        setImportStatus("error");
        setTimeout(() => setImportStatus("idle"), 2000);
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [loadDatasets],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl space-y-6"
    >
      <div>
        <h1 className="text-xl font-bold text-text-primary">設定</h1>
        <p className="mt-1 text-sm text-text-tertiary">
          アプリケーションの設定を管理します
        </p>
      </div>

      <div className="space-y-6">
        {/* === API設定 (Gemini API Key - 既存をそのまま維持) === */}
        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-5">
          <div className="flex items-center gap-3 mb-4">
            <Key className="h-5 w-5 text-accent" />
            <h2 className="text-sm font-medium text-text-primary">API設定</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-text-tertiary">
                Gemini API Key
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-accent"
              />
              <p className="mt-1 text-[10px] text-text-muted">
                AI機能を使用するにはAPIキーが必要です
              </p>
            </div>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <Save className="h-4 w-4" />
              {saved ? "保存しました" : "保存"}
            </button>
          </div>
        </div>

        {/* === 表示設定 (ダークモードトグル - 機能化) === */}
        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-5">
          <div className="flex items-center gap-3 mb-4">
            <Palette className="h-5 w-5 text-accent" />
            <h2 className="text-sm font-medium text-text-primary">表示設定</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-bg-tertiary p-3">
              <div className="flex items-center gap-3">
                {darkMode ? (
                  <Moon className="h-4 w-4 text-accent" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-400" />
                )}
                <div>
                  <p className="text-sm text-text-primary">ダークモード</p>
                  <p className="text-xs text-text-tertiary">
                    {darkMode ? "ダークモードが有効です" : "ライトモードが有効です"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`relative h-6 w-10 rounded-full p-0.5 transition-colors ${
                  darkMode ? "bg-accent" : "bg-text-muted/30"
                }`}
              >
                <div
                  className={`h-5 w-5 rounded-full bg-white transition-transform ${
                    darkMode ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* === データ管理 (エクスポート / インポート追加) === */}
        <div className="rounded-xl border border-border-subtle bg-bg-secondary p-5">
          <div className="flex items-center gap-3 mb-4">
            <Database className="h-5 w-5 text-accent" />
            <h2 className="text-sm font-medium text-text-primary">データ管理</h2>
          </div>
          <div className="space-y-3">
            {/* エクスポート */}
            <div className="flex items-center justify-between rounded-lg bg-bg-tertiary p-3">
              <div>
                <p className="text-sm text-text-primary">データエクスポート</p>
                <p className="text-xs text-text-tertiary">
                  全データセットをJSONファイルとしてダウンロード
                </p>
              </div>
              <button
                onClick={handleExportData}
                className="flex items-center gap-1.5 rounded-lg border border-accent/30 px-3 py-1.5 text-xs text-accent transition-colors hover:bg-accent/10"
              >
                <Download className="h-3.5 w-3.5" />
                エクスポート
              </button>
            </div>

            {/* インポート */}
            <div className="flex items-center justify-between rounded-lg bg-bg-tertiary p-3">
              <div>
                <p className="text-sm text-text-primary">データインポート</p>
                <p className="text-xs text-text-tertiary">
                  JSONファイルからデータセットを読み込み
                </p>
              </div>
              <div className="flex items-center gap-2">
                {importStatus === "success" && (
                  <span className="flex items-center gap-1 text-xs text-green-400">
                    <Check className="h-3.5 w-3.5" />
                    完了
                  </span>
                )}
                {importStatus === "error" && (
                  <span className="text-xs text-error">エラー</span>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-lg border border-accent/30 px-3 py-1.5 text-xs text-accent transition-colors hover:bg-accent/10"
                >
                  <Upload className="h-3.5 w-3.5" />
                  インポート
                </button>
              </div>
            </div>

            {/* ローカルデータクリア (既存) */}
            <div className="flex items-center justify-between rounded-lg bg-bg-tertiary p-3">
              <div>
                <p className="text-sm text-text-primary">ローカルデータ</p>
                <p className="text-xs text-text-tertiary">
                  IndexedDBに保存されたすべてのデータ
                </p>
              </div>
              <button className="rounded-lg border border-error/30 px-3 py-1.5 text-xs text-error transition-colors hover:bg-error/10">
                クリア
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
