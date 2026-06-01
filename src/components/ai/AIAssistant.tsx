"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  MessageSquare,
  Trash2,
  Bot,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAIStore } from "@/store/aiStore";
import { useDataStore } from "@/store/dataStore";
import { InsightCard } from "./InsightCard";

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { queries, isQuerying, submitQuery, loadQueryHistory, clearInsights } =
    useAIStore();
  const { activeDatasetId } = useDataStore();

  // データセット変更時に履歴を読み込む
  useEffect(() => {
    if (activeDatasetId) {
      loadQueryHistory(activeDatasetId);
    }
  }, [activeDatasetId, loadQueryHistory]);

  // 新しいメッセージが来たら自動スクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [queries, isQuerying]);

  // パネルが開いたらインプットにフォーカス
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!query.trim() || isQuerying || !activeDatasetId) return;
    const q = query.trim();
    setQuery("");
    await submitQuery(q, activeDatasetId);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // 表示する履歴（新しい順→古い順に逆転して時系列表示）
  const displayQueries = [...queries].reverse();

  return (
    <>
      {/* フローティングトグルボタン */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-accent shadow-lg shadow-accent/25 text-white transition-colors hover:bg-accent-hover"
          >
            <Sparkles className="h-6 w-6" />
            {queries.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white">
                {queries.length}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* AIパネル */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-6 right-6 z-50 flex w-96 flex-col rounded-2xl border border-border-subtle bg-bg-secondary shadow-2xl"
            style={{ height: "500px" }}
          >
            {/* ヘッダー */}
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
                  <Sparkles className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text-primary">
                    AIアシスタント
                  </h3>
                  <p className="text-[10px] text-text-muted">
                    {activeDatasetId
                      ? "データについて質問できます"
                      : "データセットを選択してください"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {queries.length > 0 && (
                  <button
                    onClick={clearInsights}
                    className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-secondary"
                    title="履歴をクリア"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg-hover hover:text-text-secondary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* メッセージエリア */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
              {displayQueries.length === 0 && !isQuerying ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex h-full flex-col items-center justify-center text-center"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent/10">
                    <MessageSquare className="h-6 w-6 text-accent" />
                  </div>
                  <p className="text-sm font-medium text-text-secondary">
                    AIに質問してみましょう
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    データの傾向分析、異常値検出など
                  </p>

                  {/* クイック提案 */}
                  {activeDatasetId && (
                    <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                      {[
                        "データの概要を教えて",
                        "異常値を検出して",
                        "トレンドを分析して",
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => {
                            setQuery(suggestion);
                            setTimeout(() => inputRef.current?.focus(), 0);
                          }}
                          className="rounded-full border border-border-default bg-bg-tertiary px-2.5 py-1 text-[11px] text-text-secondary transition-colors hover:border-accent hover:text-accent"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              ) : (
                <>
                  {displayQueries.map((q) => (
                    <div key={q.id} className="space-y-2">
                      {/* ユーザーの質問 */}
                      <motion.div
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-start gap-2 justify-end"
                      >
                        <div className="max-w-[80%] rounded-xl rounded-tr-sm bg-accent px-3 py-2 text-xs text-white">
                          {q.query}
                        </div>
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20">
                          <User className="h-3 w-3 text-accent" />
                        </div>
                      </motion.div>

                      {/* AIの回答 */}
                      {q.response && (
                        <motion.div
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-start gap-2"
                        >
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bg-tertiary">
                            <Bot className="h-3 w-3 text-text-secondary" />
                          </div>
                          <div className="max-w-[85%]">
                            <InsightCard response={q.response} />
                          </div>
                        </motion.div>
                      )}
                    </div>
                  ))}

                  {/* ローディング中 */}
                  {isQuerying && (
                    <motion.div
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-start gap-2"
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bg-tertiary">
                        <Bot className="h-3 w-3 text-text-secondary" />
                      </div>
                      <div className="rounded-xl rounded-tl-sm border border-border-subtle bg-bg-tertiary px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-3 w-3 animate-spin text-accent" />
                          <span className="text-xs text-text-muted">
                            分析中...
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* 入力エリア */}
            <div className="border-t border-border-subtle p-3">
              <div
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 transition-all duration-200",
                  !activeDatasetId
                    ? "border-border-subtle bg-bg-tertiary opacity-50"
                    : isQuerying
                      ? "border-accent/50 bg-bg-primary"
                      : "border-border-default bg-bg-tertiary",
                )}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    activeDatasetId
                      ? "質問を入力..."
                      : "データセットを選択してください"
                  }
                  disabled={isQuerying || !activeDatasetId}
                  className="flex-1 bg-transparent text-xs text-text-primary placeholder:text-text-muted outline-none disabled:cursor-not-allowed"
                />
                <button
                  onClick={handleSubmit}
                  disabled={!query.trim() || isQuerying || !activeDatasetId}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-200",
                    query.trim() && !isQuerying && activeDatasetId
                      ? "bg-accent text-white hover:bg-accent-hover"
                      : "bg-bg-secondary text-text-muted",
                  )}
                >
                  {isQuerying ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
