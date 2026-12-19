# アーキテクチャ設計書

> このファイルにはシステム構成・データ構造・API 一覧・無料枠ガードレール設計を都度記録・最新化する。

## 1. システム全体構成
- **Frontend**: React 19 + TypeScript + Vite（`@cloudflare/vite-plugin` による Workers Static Assets 配信）
- **Backend API**: Hono on Cloudflare Workers（`/api/*` のみ Worker 実行、静的アセットは CDN 直接配信）
- **Data Storage**: 完全ローカル完結（`localStorage` のみ使用、D1 / KV / R2 などのサーバー側ストレージは不使用）
- **認証**: ログイン不要

## 2. ディレクトリ構成
- `src/client/`: フロントエンド UI
  - `App.tsx`: 2 カラム（サイドバー＋メイン）シェル、ドメイン／ステータス絞り込み、進捗集計、テーマ切り替え
  - `components/PracticeView.tsx`: 1 問ずつの回答 UI・即時詳細解説・キーボードショートカット
  - `components/QuestionListView.tsx`: 読み取り専用の問題一覧テーブル
  - `components/FeedbackModal.tsx`: Turnstile 付き要望・不具合報告モーダル
  - `components/ChangelogModal.tsx`: 更新履歴モーダル
  - `components/Icons.tsx`: 単色 SVG アイコン群（絵文字不使用）
  - `data/saaC03Questions.ts`: SAA-C03 出題 4 ドメイン定義と演習問題・詳細解説データ
  - `lib/storage.ts`: `localStorage` 読み書きユーティリティ
- `src/worker/`: Cloudflare Workers API（Hono）
- `src/shared/`: フロント・バックエンド共有型（`types.ts`, `quizTypes.ts`）および更新履歴（`changelog.ts`）
- `docs/`: 設計・機能・運用ドキュメント

## 3. ローカル永続化スキーマ（`localStorage`）
- `aws-cert-study:saa-c03:answers:v1`: `Record<questionId, { questionId, selectedOptionIds, isCorrect, attempts, answeredAt }>`
- `aws-cert-study:theme:v1`: `"system" | "light" | "dark"`

## 4. API エンドポイント一覧
- `GET /api/health` — ヘルスチェック
- `GET /api/config` — クライアント初期設定（`Cache-Control: public, max-age=60`）
- `POST /api/feedback` — 要望・不具合報告（Turnstile 検証＋IP 単位レートリミット＋入力サイズ制限＋GitHub Issue 自動起票）

## 5. 無料枠ガードレール設計（`New_Ideas#1` 準拠）
- Free プラン厳守、クレカ必須サービス（R2 等）不使用
- 問題データ・学習履歴はフロントエンド＋`localStorage` で完結させ、演習操作で Worker 実行回数を消費しない
- キルスイッチ（`MAINTENANCE_MODE`, `FEEDBACK_ENABLED`）
- KV 書き込みを消費しないインメモリレートリミット
- `observability.enabled: true` / `observability.traces.enabled: true` を維持
