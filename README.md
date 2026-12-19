# cloudflare-app-template

[HiroyukiKanbayashi/New_Ideas#1](https://github.com/HiroyukiKanbayashi/New_Ideas/issues/1)（新規ソフトウェア共通開発ガイドライン）を継承した Cloudflare Workers アプリ用スターターテンプレートです。

## 含まれているもの
- **ガイドライン継承**: [AGENTS.md](AGENTS.md) / [docs/GUIDELINES.md](docs/GUIDELINES.md)
- **仕様・運用ドキュメント構成**: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) / [docs/FEATURES.md](docs/FEATURES.md) / [docs/OPERATIONS.md](docs/OPERATIONS.md)
- **標準スタック**: Cloudflare Workers + Hono + Vite + React + TypeScript
- **要望・フィードバック機能**: UI モーダル + `POST /api/feedback`（Cloudflare Turnstile 検証・レートリミット・GitHub Issue 自動起票）
- **更新履歴・バージョン表示**: フッターのバージョン表示から Changelog モーダルを表示
- **無料枠ガードレール**: キルスイッチ（`MAINTENANCE_MODE`, `FEEDBACK_ENABLED`）、ペイロード制限、タイムアウト、Observability 有効化

## 開発・改修ルール
- 改修時は必ず **GitHub Issue を起票してチェック項目を設定し、全クリアしてからクローズ** します。
- 仕様・設計・運用手順の変更は、すべて都度 **`docs/` 配下へ記録・最新化** します。

## 新規アプリ作成手順（Use this template）
1. GitHub で **「Use this template」** から新しいリポジトリを作成します。
2. `package.json` と `wrangler.jsonc` の `name`, `APP_NAME`, `GITHUB_OWNER`, `GITHUB_REPO` を新しいアプリ向けに変更します。
3. ローカル開発用に `.dev.vars.example` を `.dev.vars` にコピーします。
   ```bash
   cp .dev.vars.example .dev.vars
   npm install
   npm run dev
   ```
4. 本番デプロイ前に、Cloudflare Turnstile ウィジェットと対象リポジトリ専用の Fine-grained PAT（`Issues: Read and write` のみ）を作成し、シークレットを登録します。
   ```bash
   npx wrangler secret put TURNSTILE_SECRET
   npx wrangler secret put GITHUB_TOKEN
   ```
   ※本番の `wrangler.jsonc` では `TURNSTILE_SITE_KEY` と `TURNSTILE_HOSTNAMES`（`localhost` を含めない本番ドメイン）を設定してください。
5. デプロイします。
   ```bash
   npm run deploy
   ```
