# アーキテクチャ設計書

> このファイルにはシステム構成・DB スキーマ・API 一覧・無料枠ガードレール設計を都度記録・最新化する。

## 1. システム全体構成
- **Frontend**: React + TypeScript + Vite（`@cloudflare/vite-plugin`）
- **Backend API**: Hono on Cloudflare Workers（`/api/*`）
- **Data Storage**: ローカル優先（`localStorage` / `IndexedDB`）。サーバー側 DB が必要な場合は Cloudflare D1。

## 2. ディレクトリ構成
- `src/client/`: フロントエンド UI
- `src/worker/`: Cloudflare Workers API（Hono）
- `src/shared/`: フロント・バックエンド共有型および Changelog
- `docs/`: 設計・機能・運用ドキュメント

## 3. API エンドポイント一覧
- `GET /api/health` — ヘルスチェック
- `GET /api/config` — クライアント初期設定
- `POST /api/feedback` — 要望・不具合報告（Turnstile 検証＋レートリミット＋GitHub Issue 自動起票）

## 4. 無料枠ガードレール設計（#1 準拠）
- Free プラン厳守、クレカ必須サービス（R2 等）は原則使用しない
- キルスイッチ（`MAINTENANCE_MODE`, `FEEDBACK_ENABLED`）
- KV 書き込みを消費しないレートリミット
