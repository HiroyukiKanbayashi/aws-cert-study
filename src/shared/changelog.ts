import type { ChangelogEntry } from "./types";

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: "0.1.1",
    date: "2026-12-19",
    changes: [
      {
        type: "added",
        text: "Linear 風ミニマルデザインに合わせた SVG Favicon（/favicon.svg）を設定",
      },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-19",
    changes: [
      {
        type: "added",
        text: "AWS Solutions Architect - Associate（SAA-C03）の4ドメイン全20問の演習問題と詳細解説（全体解説・各選択肢の正誤理由・試験のポイント・関連サービス）を収録",
      },
      {
        type: "added",
        text: "1問ずつ回答して即座に解説を確認できる演習モード、問題一覧ビュー、ドメイン・ステータス絞り込み、キーボードショートカットを実装",
      },
      {
        type: "added",
        text: "回答履歴・正答率・テーマ設定の localStorage 永続化（ログイン不要・サーバー保存なし）を実装",
      },
      {
        type: "added",
        text: "共通機能（Turnstile 付き要望・不具合報告フォーム、更新履歴モーダル、無料枠ガードレール）を整備",
      },
    ],
  },
];
