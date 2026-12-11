import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CanvasError, fetchCanvas, simulateCanvas } from "../../../lib/canvas.ts";
import { checkBaseUrl } from "../../../lib/canvas-probe.ts";
import { FeedError, fetchFeed, parseFeed, shiftSample } from "../../../lib/feed.ts";

const sample = async () => parseFeed(shiftSample(await readFile(join(process.cwd(), "sample", "canvas.ics"), "utf8")));

/**
 * T-03: a personal Canvas token may only be used by its owner (Canvas's rules),
 * so it is read only when the app is opened on this same computer
 * (localhost, with `npm run dev` or `npm start`) and `.env.local` has one.
 * Everywhere else, including the live demo, the same flow runs on simulated data.
 */
const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);

const isLocal = (request: Request) => LOCAL.has(new URL(request.url).hostname) && !process.env.VERCEL;

/** Whether this computer holds a Canvas token, so the app can connect by itself. Never reveals the token. */
export async function GET(request: Request) {
  return Response.json({ canvasApi: isLocal(request) && !!process.env.CANVAS_TOKEN?.trim() });
}

async function canvasApi(request: Request) {
  const token = process.env.CANVAS_TOKEN?.trim();
  const local = isLocal(request);
  if (!token || !local) {
    const reason = local ? "There is no Canvas token in .env.local, so this is simulated data." : "This is simulated data.";
    return { ...simulateCanvas(await sample()), simulated: true, notice: reason };
  }
  return { ...(await fetchCanvas(checkBaseUrl(process.env.CANVAS_BASE_URL), token)), simulated: false };
}

// The link holds a private token, so it travels in the body and is never logged.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const feed = typeof body?.feed === "string" ? body.feed : "";
  try {
    if (feed === "canvas-api") return Response.json(await canvasApi(request));
    return Response.json({ items: feed === "sample" ? await sample() : parseFeed(await fetchFeed(feed)) });
  } catch (error) {
    if (error instanceof FeedError || error instanceof CanvasError) return Response.json({ error: error.message }, { status: 422 });
    console.error("Import failed:", error instanceof Error ? error.name : "unknown error");
    return Response.json({ error: "Aryon couldn’t read that calendar. Nothing was imported." }, { status: 500 });
  }
}
