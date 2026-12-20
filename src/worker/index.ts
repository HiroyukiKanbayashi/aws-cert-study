import { Hono } from "hono";
import type {
  AppConfigResponse,
  FeedbackCategory,
  FeedbackRequest,
  FeedbackResponse,
} from "../shared/types";
import { verifyTurnstileToken } from "./lib/turnstile";
import { checkRateLimit } from "./lib/rateLimit";
import { createGitHubFeedbackIssue } from "./lib/github";
import { FREE_TIER_BUDGET, withEdgeCache } from "./lib/freeTierGuardrails";

export interface WorkerEnv extends Env {
  TURNSTILE_SECRET?: string;
  GITHUB_TOKEN?: string;
}

const VALID_CATEGORIES = new Set<FeedbackCategory>(["feature", "bug", "other"]);
const MAX_FEEDBACK_BODY_BYTES = 16 * 1024; // 16 KB

function isFlagEnabled(value: string | undefined): boolean {
  return value === "true";
}

const app = new Hono<{ Bindings: WorkerEnv }>();

// Kill switch middleware: block mutating & app APIs when MAINTENANCE_MODE=true
app.use("/api/*", async (c, next) => {
  const path = c.req.path;
  if (
    isFlagEnabled(c.env.MAINTENANCE_MODE) &&
    path !== "/api/health" &&
    path !== "/api/config"
  ) {
    return c.json(
      { ok: false, error: "現在メンテナンス中のため一時的に停止しています。" },
      503,
    );
  }
  await next();
});

app.get("/api/health", (c) => {
  return c.json({
    ok: true,
    version: c.env.APP_VERSION,
    maintenanceMode: isFlagEnabled(c.env.MAINTENANCE_MODE),
  });
});

app.get("/api/config", async (c) => {
  return withEdgeCache(c, FREE_TIER_BUDGET.PUBLIC_API_EDGE_CACHE_SECONDS, async () => {
    const maintenanceMode = isFlagEnabled(c.env.MAINTENANCE_MODE);
    const payload: AppConfigResponse = {
      appName: c.env.APP_NAME,
      appVersion: c.env.APP_VERSION,
      maintenanceMode,
      feedbackEnabled: !maintenanceMode && isFlagEnabled(c.env.FEEDBACK_ENABLED),
      turnstileSiteKey: c.env.TURNSTILE_SITE_KEY,
    };
    return c.json(payload);
  });
});

app.post("/api/feedback", async (c) => {
  if (!isFlagEnabled(c.env.FEEDBACK_ENABLED)) {
    return c.json<FeedbackResponse>(
      { ok: false, error: "現在、要望・不具合の受付を一時停止しています。" },
      503,
    );
  }

  const contentLength = Number(c.req.header("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_FEEDBACK_BODY_BYTES) {
    return c.json<FeedbackResponse>(
      { ok: false, error: "送信データが大きすぎます。" },
      413,
    );
  }

  const clientIp =
    c.req.header("cf-connecting-ip") ??
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";

  const rate = checkRateLimit(`feedback:${clientIp}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return c.json<FeedbackResponse>(
      {
        ok: false,
        error: "送信回数の上限に達しました。しばらく時間をおいて再試行してください。",
      },
      429,
      rate.retryAfterSec ? { "Retry-After": String(rate.retryAfterSec) } : undefined,
    );
  }

  let body: Partial<FeedbackRequest>;
  try {
    const rawText = await c.req.text();
    if (rawText.length > MAX_FEEDBACK_BODY_BYTES) {
      return c.json<FeedbackResponse>(
        { ok: false, error: "送信データが大きすぎます。" },
        413,
      );
    }
    body = JSON.parse(rawText) as Partial<FeedbackRequest>;
  } catch {
    return c.json<FeedbackResponse>(
      { ok: false, error: "リクエスト形式が不正です。" },
      400,
    );
  }

  const category = body.category;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken : "";

  if (!category || !VALID_CATEGORIES.has(category)) {
    return c.json<FeedbackResponse>(
      { ok: false, error: "カテゴリを選択してください。" },
      400,
    );
  }
  if (title.length < 2 || title.length > 100) {
    return c.json<FeedbackResponse>(
      { ok: false, error: "タイトルは 2〜100 文字で入力してください。" },
      400,
    );
  }
  if (description.length < 5 || description.length > 2000) {
    return c.json<FeedbackResponse>(
      { ok: false, error: "詳細は 5〜2000 文字で入力してください。" },
      400,
    );
  }

  const expectedHostnames = new Set(
    (c.env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean),
  );

  const verification = await verifyTurnstileToken({
    token: turnstileToken,
    secret: c.env.TURNSTILE_SECRET ?? "",
    remoteIp: clientIp !== "unknown" ? clientIp : undefined,
    expectedAction: "feedback",
    expectedHostnames,
  });

  if (!verification.ok) {
    console.warn(
      JSON.stringify({
        event: "turnstile_rejected",
        reason: verification.reason,
      }),
    );
    return c.json<FeedbackResponse>(
      { ok: false, error: "ボット検証に失敗しました。もう一度お試しください。" },
      403,
    );
  }

  const result = await createGitHubFeedbackIssue({
    token: c.env.GITHUB_TOKEN ?? "",
    owner: c.env.GITHUB_OWNER ?? "",
    repo: c.env.GITHUB_REPO ?? "",
    category,
    title,
    description,
    appVersion: body.appVersion || c.env.APP_VERSION,
    userAgent: c.req.header("user-agent") ?? "unknown",
  });

  if (!result.ok) {
    return c.json<FeedbackResponse>({ ok: false, error: result.error }, 502);
  }

  return c.json<FeedbackResponse>(
    {
      ok: true,
      issueUrl: result.issueUrl,
      dryRun: result.dryRun,
    },
    201,
  );
});

export default app;
