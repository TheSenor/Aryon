import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { sampleImport } from "../../../sample/assignment-details.ts";
import { FeedError, fetchFeed, parseFeed, shiftSample } from "../../../lib/feed.ts";

// The link holds a private token, so it travels in the body and is never logged.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const feed = typeof body?.feed === "string" ? body.feed : "";
  try {
    const ics = feed === "sample"
      ? shiftSample(await readFile(join(process.cwd(), "sample", "canvas.ics"), "utf8"))
      : await fetchFeed(feed);
    const items = parseFeed(ics);
    return Response.json(feed === "sample" ? sampleImport(items) : { items });
  } catch (error) {
    if (error instanceof FeedError) return Response.json({ error: error.message }, { status: 422 });
    console.error("Import failed:", error instanceof Error ? error.name : "unknown error");
    return Response.json({ error: "Aryon couldn’t read that calendar. Nothing was imported." }, { status: 500 });
  }
}
