"use client";

import { motion } from "framer-motion";
import { FileUploader } from "@/components/data/FileUploader";
import { DataTable } from "@/components/data/DataTable";
import { useDataStore } from "@/store/dataStore";
import { Database, Trash2 } from "lucide-react";

export default function ImportPage() {
  const { datasets, removeDataset, setActiveDataset, activeDatasetId } =
    useDataStore();

  const activeDataset = datasets.find((d) => d.id === activeDatasetId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-xl font-bold text-text-primary">データ取込</h1>
        <p className="mt-1 text-sm text-text-tertiary">
          CSV/Excelファイルをアップロードしてデータを取り込みます
        </p>
      </div>

      <FileUploader />

      {datasets.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-text-primary">
            データセット一覧
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {datasets.map((ds) => (
              <div
                key={ds.id}
                onClick={() => setActiveDataset(ds.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setActiveDataset(ds.id)}
                className={`flex cursor-pointer items-start justify-between rounded-xl border p-4 text-left transition-all ${
                  activeDatasetId === ds.id
                    ? "border-accent bg-accent-subtle"
                    : "border-border-subtle bg-bg-secondary hover:border-border-active"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Database className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      {ds.name}
                    </p>
                    <p className="mt-1 text-xs text-text-tertiary">
                      {ds.rowCount}行 x {ds.columns.length}列
                    </p>
                    <p className="text-[10px] text-text-muted">
                      {new Date(ds.createdAt).toLocaleString("ja-JP")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeDataset(ds.id);
                  }}
                  className="rounded-md p-1 text-text-muted transition-colors hover:bg-error/10 hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeDataset && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-text-primary">
            プレビュー: {activeDataset.name}
          </h2>
          <DataTable
            columns={activeDataset.columns}
            data={activeDataset.rows}
          />
        </div>
      )}
    </motion.div>
  );
}
