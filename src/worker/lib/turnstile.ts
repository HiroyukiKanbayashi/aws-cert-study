const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

interface SiteverifyResult {
  success?: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
}

export interface VerifyTurnstileParams {
  token: string;
  secret: string;
  remoteIp?: string;
  expectedAction: string;
  expectedHostnames: Set<string>;
}

export async function verifyTurnstileToken(
  params: VerifyTurnstileParams,
): Promise<{ ok: boolean; reason?: string }> {
  const { token, secret, remoteIp, expectedAction, expectedHostnames } = params;

  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048 ||
    !secret ||
    expectedHostnames.size === 0
  ) {
    return { ok: false, reason: "invalid_turnstile_request" };
  }

  let result: SiteverifyResult;
  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    if (remoteIp) {
      body.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(10_000),
        body,
      },
    );

    if (!res.ok) {
      return { ok: false, reason: `siteverify_http_${res.status}` };
    }
    result = (await res.json()) as SiteverifyResult;
  } catch {
    // Fail closed on network / timeout / parse error
    return { ok: false, reason: "siteverify_fetch_failed" };
  }

  if (!result.success) {
    return { ok: false, reason: "turnstile_failed" };
  }

  // Cloudflare's dummy test secret returns hostname "example.com" and empty action.
  // Allow this only when the deployment explicitly includes localhost/127.0.0.1.
  const isLocalTestSecret =
    secret === TURNSTILE_TEST_SECRET &&
    (expectedHostnames.has("localhost") || expectedHostnames.has("127.0.0.1"));

  if (!isLocalTestSecret) {
    if (result.action !== expectedAction) {
      return { ok: false, reason: "turnstile_action_mismatch" };
    }
    if (!result.hostname || !expectedHostnames.has(result.hostname)) {
      return { ok: false, reason: "turnstile_hostname_mismatch" };
    }
  }

  return { ok: true };
}
