# 新規ソフトウェア共通開発ガイドライン

> **継承元**: [HiroyukiKanbayashi/New_Ideas#1](https://github.com/HiroyukiKanbayashi/New_Ideas/issues/1)

## 目的
今後作成するすべてのソフトウェアにおいて、**「ランニングコスト完全無料（Cloudflare 無料枠内）」** かつ **「ユーザーからのフィードバックを素早く改善に活かせる仕組み」** を標準化する。

---

## 1. インフラ・運用方針（Cloudflare 無料枠 & ガードレール）

1. **課金防止**
   - Cloudflare Free プランを維持し、従量課金プランへはアップグレードしない。
   - クレジットカード登録が必須のサービス（R2 等）は原則使用しない。
2. **リソース消費の抑制（特に D1 `rows_read` 500万行/日 対策）**
   - 静的アセットおよび Workers Cache API（`withEdgeCache()` / `caches.default`）を活用し、公開読み取り系 API の再アクセス・ボット巡回による D1 読み取りを 0 行にする（認証必須・ユーザー固有 API は除く）。
   - 毎リクエストで全件 `COUNT(*)` や多対多テーブルの全件 `JOIN` 集計を行わず、件数・最新日時などは書き込み／バッチ完了時にマテリアライズドカラムまたは単一行 `site_stats` テーブルへ保存する。
   - 期間絞り込み＋`GROUP BY` 等で SQLite が意図せず全表スキャンを選ばないよう、`EXPLAIN QUERY PLAN` で確認し必要に応じて `CROSS JOIN` でカバリングインデックス駆動を強制する。
   - すべての D1 読み取り API で `checkRowsReadBudget()` による実行時監視を行い、デプロイ前に `npm run check:guardrails` を必須とする。
   - KV の書き込み上限（1,000回/日）を超える使い方を避ける。
   - 外部 API 呼び出しには必ずタイムアウト（`AbortSignal.timeout`）を設ける。
3. **悪用・スパム対策**
   - フォーム送信・書き込み系 API には Cloudflare Turnstile を必須とする（`success`, `action`, `hostname` を検証）。
   - レートリミットと入力バリデーション（文字数・ペイロード上限）を実装する。
4. **緊急停止・監視**
   - `MAINTENANCE_MODE=true` で書き込み系・API を停止、`FEEDBACK_ENABLED=false` で要望起票のみ停止できるキルスイッチを維持する。
   - `wrangler.jsonc` で Workers Logs / Traces（`observability`）を有効化する。

---

## 2. 標準技術スタック
- **言語**: TypeScript
- **実行基盤**: Cloudflare Workers（Static Assets 統合）
- **フレームワーク**: Hono（バックエンド）+ Vite / React（フロントエンド）
- **データ永続化**: ローカル優先（`localStorage` / `IndexedDB`）。サーバー側 DB は Cloudflare D1。
- **認証**: 原則ログイン不要。必要時は外部 OAuth（Google / GitHub 等）または Cloudflare Access。
- **シークレット管理**: ローカルは `.dev.vars`（Git 除外）、本番は `wrangler secret put` / GitHub Secrets。

---

## 3. UI・デザイン方針（Linear 風ミニマル基準）
毎日開いても疲れない、静かで洗練されたシンプルな UI を標準とする。
- **配色**: 無彩色（白・グレー・黒）をベースとし、強い色はエラー・遅延など本当に注目すべき最小要素（ドット・極細ライン）に限定する。
- **絵文字の廃止**: UI 上の装飾的な絵文字は使用せず、極細の単色 SVG アイコンとテキストで構成する。
- **読む UI と編集 UI の分離**: 一覧画面に入力フォームや操作ボタンを常時むき出しにせず、クリックで開く右詳細ドロワーやモーダルに収納する。
- **管理機能の集約**: 設定・招待・要望・バージョン表示・ログアウト等はヘッダーに並べず、サイドバー下部などに静かにまとめる。
- **余白と極薄ライン**: 四角いカードの多重囲いを避け、1px の極薄区切り線と余白、等幅数字（`tabular-nums`）で視認性を高める。

---

## 4. すべてのソフトウェアに付属する共通機能

### 3-1. 要望・フィードバック機能（GitHub Issue 自動起票）
- アプリ内の常設ボタンから「機能要望 / 不具合報告 / その他」を送信可能。
- Workers バックエンド（`POST /api/feedback`）で Turnstile 検証・レートリミット後、GitHub REST API で対象リポジトリに Issue を自動起票。
- Fine-grained PAT は対象リポジトリの `Issues: Read and write` のみに権限を限定。
- 起票時にラベル（`user-feedback` + カテゴリ別）とアプリバージョン・環境情報を自動付与。

### 3-2. 更新履歴（Changelog）・バージョン表示
- フッターに現在のバージョン（例: `v0.1.0`）を表示し、クリックで更新履歴モーダルを表示。
- リリース時に `src/shared/changelog.ts` と `CHANGELOG.md` を更新する。

---

## 5. 改修・開発フロー（Issue 駆動 ＆ `docs/` への常時記録）
すべての機能追加・改修・バグ修正は、必ず以下のサイクルで行う。
1. **Issue 起票**: 作業開始前に GitHub Issue を立て、完了条件となる **チェック項目（`- [ ]` リスト）** を明記する。
2. **実装・検証・`docs/` 更新**: チェック項目に沿って実装し、型チェック・ビルド・動作確認に加えて、**設計・機能仕様・運用手順の変更をすべて都度 `docs/` 配下（`ARCHITECTURE.md`, `FEATURES.md`, `OPERATIONS.md` 等）へ記録・最新化する**。
3. **全チェッククリア＆クローズ**: すべてのチェック項目を `- [x]` に更新し、コミット／デプロイ完了を確認した上で Issue をクローズする。
