# 運用・開発手順書

> このファイルには本番環境情報・ローカル開発・デプロイ・シークレット設定手順を都度記録・最新化する。

## 1. 環境情報
- **リポジトリ**: `HiroyukiKanbayashi/aws-cert-study`
- **Worker 名**: `aws-cert-study`（`wrangler.jsonc` の `name`）
- **本番 URL**: https://aws-cert-study.nc-portal-jp.workers.dev
- **サーバー側 DB**: なし（`localStorage` のみ）

## 2. ローカル開発・検証手順
```bash
cp .dev.vars.example .dev.vars
npm install
npm run dev
```

型チェック・ビルド：
```bash
npm run typecheck
npm run build
```

## 3. 本番デプロイ・シークレット設定手順
1. Cloudflare Secrets に以下を登録（Git へコミット禁止）：
   ```bash
   npx wrangler secret put TURNSTILE_SECRET
   npx wrangler secret put GITHUB_TOKEN
   ```
2. `wrangler.jsonc` の `TURNSTILE_SITE_KEY` と `TURNSTILE_HOSTNAMES` を本番ドメインに合わせて設定する。
3. デプロイ実行：
   ```bash
   npm run cf-typegen
   npm run build
   npx wrangler deploy
   ```

## 4. 改修時の開発フロー（必須）
1. GitHub Issue を起票し、完了条件のチェック項目（`- [ ]`）を設定する。
2. 実装・型チェック・ビルド・動作確認とともに、仕様変更を `docs/` 配下へ都度記録する。
3. すべてのチェック項目をクリア（`- [x]`）してから Issue をクローズする。
