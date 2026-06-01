"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileSpreadsheet, X, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { parseCSV } from "@/lib/parsers/csv-parser";
import { parseExcel } from "@/lib/parsers/excel-parser";
import { useDataStore } from "@/store/dataStore";
import { generateId } from "@/lib/utils";
import type { Dataset } from "@/types/dataset";

export function FileUploader() {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const addDataset = useDataStore((s) => s.addDataset);

  const processFile = useCallback(
    async (file: File) => {
      setIsProcessing(true);
      setResult(null);

      try {
        const ext = file.name.split(".").pop()?.toLowerCase();
        let parsed;

        if (ext === "csv" || ext === "tsv") {
          parsed = await parseCSV(file);
        } else if (ext === "xlsx" || ext === "xls") {
          parsed = await parseExcel(file);
        } else {
          throw new Error("サポートされていないファイル形式です (CSV/Excel のみ)");
        }

        const now = new Date().toISOString();
        const dataset: Dataset = {
          id: generateId(),
          name: file.name.replace(/\.[^/.]+$/, ""),
          source: ext === "csv" || ext === "tsv" ? "csv" : "excel",
          columns: parsed.columns,
          rows: parsed.rows,
          rowCount: parsed.rowCount,
          createdAt: now,
          updatedAt: now,
        };

        await addDataset(dataset);
        setResult({
          success: true,
          message: `${parsed.rowCount}行 x ${parsed.columns.length}列 のデータを取り込みました`,
        });
      } catch (err) {
        setResult({
          success: false,
          message:
            err instanceof Error ? err.message : "ファイルの処理に失敗しました",
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [addDataset],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  return (
    <div className="space-y-4">
      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all duration-200",
          isDragging
            ? "border-accent bg-accent-subtle"
            : "border-border-default bg-bg-secondary hover:border-border-active hover:bg-bg-tertiary",
          isProcessing && "pointer-events-none opacity-60",
        )}
      >
        <input
          type="file"
          accept=".csv,.tsv,.xlsx,.xls"
          onChange={handleFileSelect}
          className="absolute inset-0 cursor-pointer opacity-0"
          disabled={isProcessing}
        />

        {isProcessing ? (
          <Loader2 className="h-10 w-10 animate-spin text-accent" />
        ) : (
          <Upload
            className={cn(
              "h-10 w-10 transition-colors",
              isDragging ? "text-accent" : "text-text-muted",
            )}
          />
        )}

        <p className="mt-4 text-sm font-medium text-text-primary">
          {isProcessing
            ? "処理中..."
            : isDragging
              ? "ここにドロップ"
              : "ファイルをドラッグ＆ドロップ"}
        </p>
        <p className="mt-1 text-xs text-text-tertiary">
          CSV, TSV, Excel (.xlsx, .xls) に対応
        </p>

        {!isProcessing && !isDragging && (
          <button className="mt-4 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover">
            ファイルを選択
          </button>
        )}
      </motion.div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={cn(
              "flex items-center gap-3 rounded-lg border p-4",
              result.success
                ? "border-success/30 bg-success/10"
                : "border-error/30 bg-error/10",
            )}
          >
            {result.success ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
            ) : (
              <X className="h-5 w-5 shrink-0 text-error" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-text-primary">
                {result.success ? "取り込み完了" : "エラー"}
              </p>
              <p className="text-xs text-text-secondary">{result.message}</p>
            </div>
            <button
              onClick={() => setResult(null)}
              className="text-text-tertiary hover:text-text-secondary"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
