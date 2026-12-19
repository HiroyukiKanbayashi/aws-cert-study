import type { FeedbackCategory } from "../../shared/types";

const CATEGORY_META: Record<
  FeedbackCategory,
  { prefix: string; label: string; displayName: string }
> = {
  feature: {
    prefix: "[要望]",
    label: "enhancement",
    displayName: "機能要望",
  },
  bug: {
    prefix: "[不具合]",
    label: "bug",
    displayName: "不具合報告",
  },
  other: {
    prefix: "[その他]",
    label: "question",
    displayName: "その他",
  },
};

export interface CreateIssueParams {
  token: string;
  owner: string;
  repo: string;
  category: FeedbackCategory;
  title: string;
  description: string;
  appVersion: string;
  userAgent: string;
}

export async function createGitHubFeedbackIssue(
  params: CreateIssueParams,
): Promise<{ ok: true; issueUrl?: string; dryRun?: boolean } | { ok: false; error: string }> {
  const { token, owner, repo, category, title, description, appVersion, userAgent } = params;

  if (!token || !owner || !repo) {
    // Allow local verification without real GitHub credentials
    console.log(
      JSON.stringify({
        event: "feedback_dry_run",
        category,
        title,
        appVersion,
      }),
    );
    return { ok: true, dryRun: true };
  }

  const meta = CATEGORY_META[category];
  const issueTitle = `${meta.prefix} ${title}`;
  const issueBody = [
    `## 種別`,
    meta.displayName,
    ``,
    `## 詳細`,
    description,
    ``,
    `---`,
    `- **アプリバージョン**: \`v${appVersion}\``,
    `- **環境 (User-Agent)**: \`${userAgent.slice(0, 200)}\``,
    `- **送信元**: アプリ内フィードバックフォーム`,
  ].join("\n");

  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues`,
      {
        method: "POST",
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "User-Agent": `cloudflare-app-feedback/${appVersion}`,
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          title: issueTitle,
          body: issueBody,
          labels: ["user-feedback", meta.label],
        }),
      },
    );

    if (!res.ok) {
      console.error(
        JSON.stringify({
          event: "github_issue_create_failed",
          status: res.status,
        }),
      );
      return { ok: false, error: "GitHub Issue の作成に失敗しました。" };
    }

    const data = (await res.json()) as { html_url?: string };
    return { ok: true, issueUrl: data.html_url };
  } catch {
    return { ok: false, error: "GitHub への接続がタイムアウトまたは失敗しました。" };
  }
}
