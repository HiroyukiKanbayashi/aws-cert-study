import type { Context, Env as HonoEnv } from "hono";

/**
 * Cloudflare Free Tier Guardrails
 *
 * Workers Free: 100,000 req/day, 10 ms CPU/invocation, 50 subrequests/invocation
 * D1 Free: 5,000,000 rows read/day, 100,000 rows written/day, 5 GB storage
 */
export const FREE_TIER_BUDGET = {
  /** Warning threshold for D1 rows_read per single API request */
  MAX_ROWS_READ_PER_REQUEST_WARN: 2000,
  /** Browser cache max-age for public read-only APIs (seconds) */
  PUBLIC_API_CACHE_MAX_AGE_SECONDS: 60,
  /** Cloudflare Edge Cache (caches.default) TTL for public read-only APIs (seconds) */
  PUBLIC_API_EDGE_CACHE_SECONDS: 300,
} as const;

/**
 * Runtime D1 rows_read budget monitor.
 * Call after every D1-backed read endpoint to detect full-table scans early.
 */
export function checkRowsReadBudget(endpoint: string, rowsRead: number): boolean {
  if (rowsRead > FREE_TIER_BUDGET.MAX_ROWS_READ_PER_REQUEST_WARN) {
    console.warn(
      JSON.stringify({
        event: "d1_rows_read_budget_exceeded",
        endpoint,
        rowsRead,
        budget: FREE_TIER_BUDGET.MAX_ROWS_READ_PER_REQUEST_WARN,
      }),
    );
    return false;
  }
  return true;
}

/**
 * Cloudflare Workers Edge Cache helper (`caches.default`) for public read-only GET APIs.
 * Serves repeat requests and bot traffic with 0 D1 rows_read.
 * NOTE: Never use on authenticated or user-private endpoints.
 */
export async function withEdgeCache<T extends HonoEnv>(
  c: Context<T>,
  edgeTtlSeconds: number,
  compute: () => Promise<Response>,
): Promise<Response> {
  const bypass = c.req.query("fresh") === "1";
  const cache =
    typeof caches !== "undefined"
      ? (caches as unknown as { default?: Cache }).default
      : undefined;
  const cacheKey = new Request(c.req.url, { method: "GET" });

  if (cache && !bypass) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const cloned = new Response(hit.body, hit);
        cloned.headers.set("X-Cache", "HIT");
        return cloned;
      }
    } catch {
      // Cache API unavailable in local test runner; fall through
    }
  }

  const res = await compute();
  if (res.status === 200) {
    const out = new Response(res.body, res);
    out.headers.set(
      "Cache-Control",
      `public, max-age=${FREE_TIER_BUDGET.PUBLIC_API_CACHE_MAX_AGE_SECONDS}, s-maxage=${edgeTtlSeconds}`,
    );
    out.headers.set("X-Cache", "MISS");
    if (cache && !bypass) {
      const toStore = out.clone();
      try {
        c.executionCtx.waitUntil(cache.put(cacheKey, toStore));
      } catch {
        // Ignore when executionCtx is absent
      }
    }
    return out;
  }
  return res;
}

/**
 * Purge specific public API cache keys after a mutation/crawl completes.
 */
export async function purgeEdgeCaches(urls: string[]): Promise<void> {
  const cache =
    typeof caches !== "undefined"
      ? (caches as unknown as { default?: Cache }).default
      : undefined;
  if (!cache) return;
  await Promise.allSettled(
    urls.map((u) => cache.delete(new Request(u, { method: "GET" }))),
  );
}
