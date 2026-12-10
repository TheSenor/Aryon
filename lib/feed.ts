import ical from "node-ical";
import { dateField, formatTime } from "./dates.ts";
import type { ImportedItem } from "./items.ts";

/** A problem to explain to the student, in words they can act on. */
export class FeedError extends Error {}

const NOT_A_FEED =
  "That isn’t a Canvas calendar feed link. It starts with https:// and ends in .ics.";
const NOT_FOUND =
  "Canvas didn’t recognise that link. Copy it again from the Calendar Feed window in Canvas.";
const UNREACHABLE = "Canvas didn’t respond. Check the link, or try again in a minute.";

/**
 * Only Canvas feed addresses on public hosts are allowed, so this server can't
 * be used to read other pages or private networks.
 */
function checkFeedUrl(address: string): URL {
  const url = URL.parse(address.trim().replace(/^webcal:/i, "https:"));
  const isPublicHost = url && /\.[a-z][a-z0-9-]*$/i.test(url.hostname) && !/\.(local|internal|localhost)$/i.test(url.hostname);
  if (
    !isPublicHost || url.protocol !== "https:" || url.port || url.username ||
    !/^\/feeds\/calendars\/[^/]+\.ics$/.test(url.pathname)
  ) throw new FeedError(NOT_A_FEED);
  return url;
}

export async function fetchFeed(address: string, fetcher: typeof fetch = fetch): Promise<string> {
  let url = checkFeedUrl(address);
  for (let hop = 0; hop < 3; hop++) {
    let response: Response;
    let body: string;
    try {
      response = await fetcher(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(15_000) });
      body = await response.text();
    } catch {
      throw new FeedError(UNREACHABLE);
    }
    const next = response.status >= 300 && response.status < 400 && response.headers.get("location");
    if (next) {
      // Canvas sends unknown links to its sign-in page, which isn't a feed.
      const target = URL.parse(next, url);
      if (!target?.pathname.endsWith(".ics")) throw new FeedError(NOT_FOUND);
      url = checkFeedUrl(target.href);
      continue;
    }
    if (response.status >= 500) throw new FeedError(UNREACHABLE);
    if (!response.ok || !body.trimStart().startsWith("BEGIN:VCALENDAR")) throw new FeedError(NOT_FOUND);
    return body;
  }
  throw new FeedError(NOT_FOUND);
}

// node-ical returns { val, params } when a property carries extra parameters.
function text(value: unknown): string {
  if (value && typeof value === "object" && "val" in value) return String(value.val).trim();
  return typeof value === "string" ? value.trim() : "";
}

export function parseFeed(ics: string): ImportedItem[] {
  const items: ImportedItem[] = [];
  for (const event of Object.values(ical.sync.parseICS(ics))) {
    if (event?.type !== "VEVENT" || !event.start || Number.isNaN(event.start.getTime())) continue;
    const { start, uid } = event;
    const summary = text(event.summary);
    const [, title, course] = /^(.*)\[([^[\]]+)\]$/s.exec(summary) ?? [];
    const link = text(event.url);
    const description = text(event.description);
    const [body, requirements] = description.split(/(?:^|\n)\s*(?:submission requirements|requisitos de entrega)\s*:\s*/i, 2);
    const [overview, labelledInstructions] = body.split(/(?:^|\n)\s*(?:instructions|instrucciones)\s*:\s*/i, 2);
    const [first, ...paragraphs] = overview.trim().split(/\n\s*\n/);
    const brief = labelledInstructions == null ? first : overview.trim();
    const instructions = (labelledInstructions ?? paragraphs.join("\n\n")).trim();
    const isDate = event.datetype === "date";
    // Canvas exports assignments due at 23:59 as a plain date.
    const isAssignment = uid.includes("assignment");
    const day = dateField(start);
    items.push({
      id: uid,
      title: title?.trim() || summary || "Untitled",
      course: course?.trim() || "Other",
      due: isDate ? `${day}T23:59` : start.tz ? start.toISOString() : `${day}T${formatTime(start)}`,
      allDay: isDate && !isAssignment,
      ...(brief && { brief }),
      ...(instructions && { instructions }),
      ...(requirements?.trim() && { submissionRequirements: requirements.trim() }),
      ...(event.categories?.some(category => /^(exam|quiz|examen)$/i.test(String(category))) && { isExam: true }),
      url: /^https?:\/\//i.test(link) ? link : null,
    });
  }
  return items;
}

const SAMPLE_START = Date.UTC(2026, 0, 1);

/** Moves the sample calendar, written as if today were 1 January 2026, to today. */
export function shiftSample(ics: string, now = new Date()): string {
  const today = now.toLocaleDateString("en-CA", { timeZone: "Europe/Madrid" });
  const shift = Date.parse(today) - SAMPLE_START;
  return ics.replace(/^(DTSTART[^:]*:)(\d{4})(\d\d)(\d\d)/gm, (_, name, y, m, d) =>
    name + new Date(Date.UTC(+y, +m - 1, +d) + shift).toISOString().slice(0, 10).replaceAll("-", ""));
}
