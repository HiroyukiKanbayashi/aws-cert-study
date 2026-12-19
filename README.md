# AWS Cert Study

AWS 資格取得支援サイト（MVP: **SAA-C03 / AWS Certified Solutions Architect - Associate** 演習・詳細解説）。

- **共通開発ガイドライン**: `HiroyukiKanbayashi/New_Ideas#1` 準拠（Cloudflare 無料枠・ログイン不要・`localStorage` 完結・Linear 風ミニマル UI・Turnstile 付き要望フォーム・Changelog）
- **関連アイデア Issue**: `HiroyukiKanbayashi/New_Ideas#4`

## 主な機能
- SAA-C03 公式 4 ドメインに対応した演習問題（全 20 問、単一選択・複数選択対応）
- 回答直後に表示される詳細解説（全体解説・試験のポイント・全選択肢の正誤理由・関連 AWS サービス）
- ドメイン別／ステータス別（すべて・未回答・不正解）絞り込みと問題一覧ビュー
- 回答履歴・正答率の `localStorage` 永続化
- ダークモード／ライトモード切替、キーボードショートカット対応

## ローカル起動
```bash
npm install
npm run dev
```

詳細は [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)・[`docs/FEATURES.md`](docs/FEATURES.md)・[`docs/OPERATIONS.md`](docs/OPERATIONS.md) を参照してください。
