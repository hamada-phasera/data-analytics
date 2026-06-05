# data-analytics — CSVデータ分析ツール

> CSVをインポートし、フィルタ・集計・可視化して、AIによる分析レポートを生成するデータ分析Webアプリ。

[![Stack](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/) [![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/) [![Claude](https://img.shields.io/badge/Claude-SDK-d97757)](https://www.anthropic.com/) [![Gemini](https://img.shields.io/badge/Gemini-API-4285f4)](https://ai.google.dev/)

---

## 構成図

> データの取込 → 可視化 → AI分析 の流れを示す構成図。
![アーキテクチャ](docs/screenshots/01-architecture.png)

---

## 概要

手元のCSVを取り込み、表形式での絞り込み・並べ替え・集計を行い、結果を分析レポートとしてまとめるツール。**Claude / Gemini の両方のLLM**に対応し、データの要約・示唆出しを自動化する。

---

## 主な機能

- **インポート** — CSV取り込み（PapaParse）
- **分析** — TanStack Table によるソート・フィルタ・集計
- **レポート** — LLMによる分析レポート生成
- **設定** — 利用モデル・APIキー等の切り替え
- **ダーク/ライトテーマ**対応

---

## 技術スタック

| 領域 | 採用技術 |
|------|----------|
| フレームワーク | Next.js 16 (App Router) / React / TypeScript |
| AI | Anthropic Claude SDK / Google Generative AI (Gemini) |
| テーブル | TanStack React Table |
| CSV | PapaParse |
| UI | Tailwind CSS / lucide-react / next-themes |

---

## セットアップ

```bash
pnpm install
cp .env.example .env.local   # Claude / Gemini のAPIキーを設定
pnpm dev                     # 開発サーバー :3001
pnpm build
```

---

## このプロジェクトで見せられること

- **マルチLLM対応**（プロバイダ抽象化）の設計
- データ取り込み→可視化→AI示唆の一連のUX
- 実務的なテーブルUI（大量行のフィルタ/集計）

---

*※ ポートフォリオ目的の公開リポジトリです。APIキー・取り込みデータは含まれません。*
