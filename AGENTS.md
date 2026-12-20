# AGENTS.md — 共通開発ガイドライン（#1 継承ルール）

このリポジトリは `HiroyukiKanbayashi/New_Ideas#1`（新規ソフトウェア共通開発ガイドライン）を継承したスターターテンプレートから作成されています。
すべての実装・レビュー・設計判断において、以下のルールを厳守してください。詳細は [docs/GUIDELINES.md](docs/GUIDELINES.md) を参照してください。

## 0. Issue 駆動の改修ルール ＆ `docs/` への仕様記録（必須）
すべての機能追加・改修・バグ修正・ドキュメント更新を行う際は、**必ず以下の 2 つを徹底すること**：

### A. 毎回 Issue を立ててチェック項目を全クリアしてからクローズする
1. 作業着手前に GitHub Issue を起票し、完了条件となる **チェック項目（`- [ ]` リスト）** を設定する。
2. チェック項目に沿って実装・型チェック・ビルド検証・動作確認を行う。
3. **すべてのチェック項目をクリア（`- [x]`）してから** Issue をクローズする。未クリアのままクローズしない。

### B. 仕様・設計・運用はすべて都度 `docs/` 配下に残す
- 機能追加・仕様変更・構成変更・運用手順変更を行ったら、**必ず同じ改修内で `docs/` 配下の該当ドキュメントを最新化する**。
  - `docs/GUIDELINES.md`: 共通開発ガイドライン
  - `docs/ARCHITECTURE.md`: システム構成・DB スキーマ・API 一覧・無料枠ガードレール
  - `docs/FEATURES.md`: 機能仕様書
  - `docs/OPERATIONS.md`: 本番環境情報・ローカル開発・デプロイ・運用手順
- Issue のチェック項目にも必ず「`docs/` の更新」を含めること。

## 1. Cloudflare 無料枠・ガードレール（厳守）
- **Free プラン厳守**: 従量課金プラン（Workers Paid 等）へのアップグレードを前提とした設計を行わない。上限到達時は課金ではなくエラー応答で安全に停止させる。
- **クレカ必須サービスの原則禁止**: Cloudflare R2 等、クレジットカード登録が必須なサービスは原則採用しない（必要な場合はユーザーの明示承認を得て例外記録を残す）。
- **KV 書き込み節約**: KV の無料枠書き込み上限（1,000回/日）を意識し、高頻度書き込み（毎リクエストのカウント等）に KV を使わない。
- **キャッシュ・ローカル優先**: サーバー保存が不要なデータは `localStorage` / `IndexedDB` を優先し、静的アセットには適切なキャッシュを設定する。
- **D1 読み取り行数（`rows_read`）保護（必須）**:
  - D1 無料枠（500万行読み取り/日）の急激な枯渇を防ぐため、**公開読み取り系 GET API には必ず `withEdgeCache()`（Workers Cache API `caches.default` + `Cache-Control: public, max-age=60, s-maxage=300`）を適用**し、再アクセス・ボット巡回時の D1 読み取りを 0 行にする（※認証必須・ユーザー固有 API はキャッシュしない）。
  - 一覧・件数・最新日時・ファセット等の集計値を毎リクエスト `LEFT JOIN` や `SELECT COUNT(*)` で全件スキャンしてはならない。事前集計カラムや単一行サマリーテーブル（`site_stats` 等）にマテリアライズし、書き込み／バッチ完了時のみ更新する。
  - SQLite クエリプランナが `GROUP BY` のために大きな中間テーブルをフルスキャンするのを防ぐため、`EXPLAIN QUERY PLAN` を確認し、必要に応じて `CROSS JOIN` でカバリングインデックス駆動の結合順序を固定する。
  - すべての D1 読み取り API で `checkRowsReadBudget(endpoint, rowsRead)`（1リクエスト 2,000 行上限警告）を呼び出し、デプロイ前に `npm run check:guardrails` を必ず実行する。
- **悪用・スパム対策**: フォーム送信や書き込み系 API には **Cloudflare Turnstile**（`siteverify` の `success` / `action` / `hostname` 検証）＋レートリミット＋入力サイズ制限を必須とする。
- **キルスイッチ**: `MAINTENANCE_MODE` および `FEEDBACK_ENABLED` の環境変数で、書き込み系・外部連携を即停止できる状態を維持する。
- **シークレット管理**: `TURNSTILE_SECRET`、`GITHUB_TOKEN` 等の秘密情報は絶対に Git にコミットしない（ローカルは `.dev.vars`、本番は `wrangler secret put`）。

## 2. 標準技術スタック
- **言語**: TypeScript（フロント・バックエンドで `src/shared/` の型を共有）
- **基盤**: Cloudflare Workers（`@cloudflare/vite-plugin` + Workers Static Assets）
- **フレームワーク**: Hono（API）+ Vite / React（UI）
- **データ永続化**: ローカル優先。サーバー側 DB が必要な場合は Cloudflare D1 を使用。
- **認証**: 原則ログイン不要。必要な場合は外部 OAuth（Google / GitHub 等）または Cloudflare Access を利用し、自前でパスワード管理を行わない。
- **Wrangler 運用**: `wrangler.jsonc` のバインディング変更後は `npm run cf-typegen`（`wrangler types`）を実行して型を同期する。`observability.enabled` と `observability.traces.enabled` は `true` を維持する。

## 3. UI・デザイン原則（Linear 風ミニマル基準）
- **無彩色ベース**: 白・グレー・黒（ダークモードは深いスレート）を基調とし、強い色（赤など）はエラーや遅延など本当に注意が必要な最小要素のみに限定する。
- **絵文字の廃止**: UI ラベルやボタンに絵文字（✨📊📝等）を使わない。必要な場合は極細の単色 SVG アイコンを使用する。
- **一覧は「読むだけ」**: 一覧画面に入力ボックスや操作ボタンを常時並べず、行クリックで開く右ドロワーやモーダルに編集 UI を収納する。
- **静かなナビゲーション**: 設定・招待・要望・更新履歴・ログアウト等の管理系リンクはヘッダーに並べず、サイドバー下部など控えめな領域に集約する。
- **余白と極薄ライン**: 二重のカード囲いを避け、1px の極薄区切り線・十分な余白・等幅数字（`tabular-nums`）で整理する。

## 4. すべてのアプリに必須の共通機能（削除禁止）
1. **要望・フィードバック機能（GitHub Issue 自動起票）**
   - `POST /api/feedback` と UI の要望モーダルを維持し、Turnstile 検証・レートリミット経由で対象リポジトリに GitHub Issue を起票できるようにする。
2. **更新履歴（Changelog）・バージョン表示**
   - フッター等にアプリバージョンを表示し、クリックで更新履歴（`src/shared/changelog.ts` / `CHANGELOG.md`）を閲覧できる UI を維持する。
   - 機能追加・修正をリリースする際は、必ず `APP_VERSION`（`wrangler.jsonc` / `package.json`）と `src/shared/changelog.ts`・`CHANGELOG.md` を更新する。
