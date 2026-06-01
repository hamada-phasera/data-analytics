"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Plus,
  Trash2,
  Calendar,
  ChevronRight,
  FileBarChart,
} from "lucide-react";
import { useReportStore } from "@/store/reportStore";
import { useDataStore } from "@/store/dataStore";

export default function ReportsPage() {
  const router = useRouter();
  const { reports, isLoading, loadReports, createReport, deleteReport } =
    useReportStore();
  const { datasets, loadDatasets } = useDataStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [selectedDatasetId, setSelectedDatasetId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    loadReports();
    loadDatasets();
  }, [loadReports, loadDatasets]);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    const report = await createReport(newTitle.trim(), selectedDatasetId);
    setShowCreateModal(false);
    setNewTitle("");
    setSelectedDatasetId(null);
    router.push(`/reports/${report.id}`);
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("このレポートを削除しますか？")) {
      await deleteReport(id);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getDatasetName = (datasetId: string | null) => {
    if (!datasetId) return null;
    return datasets.find((d) => d.id === datasetId)?.name ?? null;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">レポート</h1>
          <p className="mt-1 text-sm text-text-tertiary">
            分析結果をレポートとして保存・エクスポートします
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          新規レポート
        </button>
      </div>

      {reports.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-default bg-bg-secondary p-16 text-center">
          <FileText className="h-12 w-12 text-text-muted" />
          <h2 className="mt-4 text-lg font-medium text-text-primary">
            レポートはまだありません
          </h2>
          <p className="mt-2 max-w-sm text-sm text-text-tertiary">
            新規レポートを作成して、テキスト、チャート、統計、テーブルなどのセクションを追加できます。
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-6 flex items-center gap-2 rounded-lg border border-border-default bg-bg-tertiary px-4 py-2 text-sm text-text-secondary transition-colors hover:border-accent hover:text-accent"
          >
            <Plus className="h-4 w-4" />
            最初のレポートを作成
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {reports.map((report) => {
              const datasetName = getDatasetName(report.datasetId);
              return (
                <motion.div
                  key={report.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => router.push(`/reports/${report.id}`)}
                  className="group cursor-pointer rounded-xl border border-border-subtle bg-bg-secondary p-5 transition-all hover:border-accent/40 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                        <FileBarChart className="h-5 w-5 text-accent" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-medium text-text-primary">
                          {report.title}
                        </h3>
                        {report.description && (
                          <p className="mt-0.5 truncate text-xs text-text-tertiary">
                            {report.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDelete(e, report.id)}
                      className="rounded-lg p-1.5 text-text-muted opacity-0 transition-all hover:bg-error/10 hover:text-error group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center gap-4 text-xs text-text-muted">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(report.updatedAt)}
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      {report.sections.length} セクション
                    </div>
                  </div>

                  {datasetName && (
                    <div className="mt-2">
                      <span className="inline-block rounded-md bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent">
                        {datasetName}
                      </span>
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-end text-xs text-text-muted transition-colors group-hover:text-accent">
                    編集する
                    <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* 新規作成モーダル */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-border-subtle bg-bg-secondary p-6 shadow-2xl"
            >
              <h2 className="text-lg font-bold text-text-primary">
                新規レポート作成
              </h2>
              <p className="mt-1 text-sm text-text-tertiary">
                レポートのタイトルとデータセットを選択してください
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-medium text-text-tertiary">
                    タイトル
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="レポートタイトルを入力..."
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                    className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-accent"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-text-tertiary">
                    データセット（オプション）
                  </label>
                  <select
                    value={selectedDatasetId ?? ""}
                    onChange={(e) =>
                      setSelectedDatasetId(e.target.value || null)
                    }
                    className="mt-1 w-full rounded-lg border border-border-default bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent"
                  >
                    <option value="">選択しない</option>
                    {datasets.map((ds) => (
                      <option key={ds.id} value={ds.id}>
                        {ds.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewTitle("");
                    setSelectedDatasetId(null);
                  }}
                  className="rounded-lg border border-border-default px-4 py-2 text-sm text-text-secondary transition-colors hover:bg-bg-tertiary"
                >
                  キャンセル
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newTitle.trim()}
                  className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  作成
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
