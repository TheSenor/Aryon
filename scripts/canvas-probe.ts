// Run with: npm run canvas:probe
// Reads CANVAS_BASE_URL and CANVAS_TOKEN from .env.local (ignored by git).
// Sends GET requests only, and prints no values, only status and field names.
import { existsSync } from "node:fs";
import { checkBaseUrl, probe } from "../lib/canvas-probe.ts";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const token = process.env.CANVAS_TOKEN?.trim();
if (!token) {
  console.error("CANVAS_TOKEN is empty. Add your own token to .env.local (Canvas > Account > Settings > New Access Token).");
  process.exit(1);
}

const results = await probe(checkBaseUrl(process.env.CANVAS_BASE_URL), token);
for (const r of results) {
  console.log(`\n## ${r.data}  (for ${r.for})\nHTTP ${r.status ?? "-"}: ${r.verdict}${r.rows === null ? "" : `, ${r.rows} rows`}`);
  console.log(JSON.stringify(r.shape, null, 2));
}
