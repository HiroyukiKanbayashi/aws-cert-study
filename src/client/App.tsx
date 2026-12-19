import { useEffect, useState } from "react";
import type { AppConfigResponse } from "../shared/types";
import { FeedbackModal } from "./components/FeedbackModal";
import { ChangelogModal } from "./components/ChangelogModal";

const DEFAULT_CONFIG: AppConfigResponse = {
  appName: "Cloudflare App Template",
  appVersion: "0.1.0",
  maintenanceMode: false,
  feedbackEnabled: true,
  turnstileSiteKey: "",
};

export function App() {
  const [config, setConfig] = useState<AppConfigResponse>(DEFAULT_CONFIG);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);

  useEffect(() => {
    fetch("/api/config")
      .then((res) => (res.ok ? (res.json() as Promise<AppConfigResponse>) : null))
      .then((data) => {
        if (data) {
          setConfig(data);
          document.title = data.appName;
        }
      })
      .catch(() => {
        // Fallback to default config
      });
  }, []);

  return (
    <div className="layout">
      <header className="header">
        <h1 className="header-title">{config.appName}</h1>
        <button
          type="button"
          className="btn"
          disabled={!config.feedbackEnabled}
          onClick={() => setFeedbackOpen(true)}
        >
          要望・不具合を送る
        </button>
      </header>

      <main className="main">
        {config.maintenanceMode && (
          <div className="maintenance-banner" role="status">
            現在メンテナンス中のため、一部機能を一時停止しています。
          </div>
        )}

        <section className="card">
          <h2 style={{ marginTop: 0 }}>スターターテンプレート稼働中</h2>
          <p>
            このアプリは共通開発ガイドライン（Cloudflare 無料枠・ガードレール・共通機能）を継承したテンプレートです。
            ここから各アプリのメイン機能を実装してください。
          </p>
          <ul>
            <li>Cloudflare Workers + Hono + Vite / React</li>
            <li>要望・不具合報告フォーム（Turnstile + GitHub Issue 自動起票）</li>
            <li>更新履歴（Changelog）・バージョン表示</li>
            <li>キルスイッチ（<code>MAINTENANCE_MODE</code> / <code>FEEDBACK_ENABLED</code>）</li>
          </ul>
        </section>
      </main>

      <footer className="footer">
        <span>{config.appName}</span>
        <div>
          <button
            type="button"
            className="btn-link"
            onClick={() => setChangelogOpen(true)}
          >
            v{config.appVersion}（更新履歴）
          </button>
          <button
            type="button"
            className="btn-link"
            disabled={!config.feedbackEnabled}
            onClick={() => setFeedbackOpen(true)}
          >
            要望・不具合を送る
          </button>
        </div>
      </footer>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        siteKey={config.turnstileSiteKey}
        appVersion={config.appVersion}
      />
      <ChangelogModal
        open={changelogOpen}
        onClose={() => setChangelogOpen(false)}
      />
    </div>
  );
}
