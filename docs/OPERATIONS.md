# 運用・開発手順書

> このファイルには本番環境情報・ローカル開発・デプロイ・シークレット設定手順を都度記録・最新化する。

## 1. 本番環境情報
- **本番 URL**: （デプロイ後に記録）
- **Worker 名**: （`wrangler.jsonc` の `name` を記録）
- **D1 データベース**: （利用する場合に記録）

## 2. ローカル開発・デプロイ手順
```bash
cp .dev.vars.example .dev.vars
npm install
npm run dev
```
本番デプロイ：
```bash
npm run cf-typegen
npm run build
npx wrangler deploy
```

## 3. 改修時の開発フロー（必須）
1. GitHub Issue を起票し、完了条件のチェック項目（`- [ ]`）を設定する。
2. 実装・型チェック・ビルド・動作確認とともに、仕様変更を `docs/` 配下へ都度記録する。
3. すべてのチェック項目をクリア（`- [x]`）してから Issue をクローズする。
