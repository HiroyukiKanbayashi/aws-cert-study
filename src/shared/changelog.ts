import type { ChangelogEntry } from "./types";

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: "0.1.0",
    date: "2026-12-15",
    changes: [
      {
        type: "added",
        text: "共通開発ガイドライン（#1）準拠のスターターテンプレートを構築",
      },
      {
        type: "added",
        text: "要望・不具合報告フォーム（Turnstile 検証・GitHub Issue 自動起票）を追加",
      },
      {
        type: "added",
        text: "更新履歴（Changelog）モーダル・バージョン表示フッターを追加",
      },
      {
        type: "added",
        text: "無料枠ガードレール（キルスイッチ・レートリミット・入力サイズ制限）を追加",
      },
    ],
  },
];
