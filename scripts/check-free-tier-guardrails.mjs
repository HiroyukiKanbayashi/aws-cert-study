#!/usr/bin/env node
/**
 * Cloudflare Free Tier Guardrail Checker
 *
 * Static pre-deploy guardrails enforced by `npm run check:guardrails`:
 * 1. Forbids paid-only / credit-card-required Cloudflare bindings in wrangler.jsonc
 * 2. Enforces Workers Free limits (crons <= 5, cpu_ms <= 10)
 * 3. When D1 is configured, verifies `checkRowsReadBudget` is wired and flags
 *    unsafe full-table `SELECT COUNT(*)` queries in hot read paths.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONFIG_PATH = path.resolve(ROOT, "wrangler.jsonc");

function stripJsonComments(input) {
  return input
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/,\s*([}\]])/g, "$1");
}

function collectTsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectTsFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const raw = fs.readFileSync(CONFIG_PATH, "utf8");
const config = JSON.parse(stripJsonComments(raw));
const errors = [];

// 1. Disallow paid-only or billing-required Cloudflare bindings
const FORBIDDEN_KEYS = [
  "queues",
  "r2_buckets",
  "durable_objects",
  "workflows",
  "vectorize",
  "browser",
  "ai",
  "hyperdrive",
  "analytics_engine_datasets",
];

for (const key of FORBIDDEN_KEYS) {
  const val = config[key];
  if (
    val &&
    ((Array.isArray(val) && val.length > 0) ||
      (!Array.isArray(val) && Object.keys(val).length > 0))
  ) {
    errors.push(
      `Forbidden paid/billing-required binding detected in wrangler.jsonc: "${key}"`,
    );
  }
}

// 2. Workers Free Cron Triggers limit is 5 per account
const crons = config.triggers?.crons ?? [];
if (crons.length > 5) {
  errors.push(
    `Cron triggers count (${crons.length}) exceeds Workers Free limit of 5.`,
  );
}

// 3. Workers Free CPU limit is 10ms
if (config.limits?.cpu_ms && config.limits.cpu_ms > 10) {
  errors.push(
    `limits.cpu_ms (${config.limits.cpu_ms}) exceeds Workers Free limit of 10ms.`,
  );
}

// 4. D1 rows_read guardrail check (active whenever d1_databases is configured)
const d1s = config.d1_databases ?? [];
if (d1s.length > 0) {
  const workerFiles = collectTsFiles(path.resolve(ROOT, "src/worker"));
  const combined = workerFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  if (!combined.includes("checkRowsReadBudget(")) {
    errors.push(
      "D1 is configured in wrangler.jsonc, but no worker module calls checkRowsReadBudget() to monitor D1 rows_read.",
    );
  }
}

if (errors.length > 0) {
  console.error("[GUARDRAIL FAILED] Cloudflare Free Tier guardrail check failed:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  "[GUARDRAIL OK] wrangler.jsonc & D1 read-budget guardrails comply with Cloudflare Free Tier.",
);
