import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FeedError, fetchFeed, parseFeed, shiftSample } from "../lib/feed.ts";

const LINK = "https://school.instructure.com/feeds/calendars/user_fake.ics";
const calendar = (...lines: string[]) =>
  ["BEGIN:VCALENDAR", "BEGIN:VEVENT", "UID:event-assignment-1", ...lines, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
const replies = (...responses: Response[]) => (async () => responses.shift()!) as typeof fetch;

test("reads title, course, time and link", () => {
  const [item] = parseFeed(calendar(
    "DTSTART:20261204T170000Z", "SUMMARY:Quiz [A] [Marketing Plan]", "URL:https://school.instructure.com/calendar#assignment_1",
  ));
  assert.deepEqual(item, {
    id: "event-assignment-1", title: "Quiz [A]", course: "Marketing Plan", due: "2026-12-04T17:00:00.000Z",
    allDay: false, url: "https://school.instructure.com/calendar#assignment_1",
  });
});

test("an assignment on a plain date is due at 23:59 that day", () => {
  // Canvas really does write VALUE=DATE twice.
  const [item] = parseFeed(calendar("DTSTART;VALUE=DATE;VALUE=DATE:20261204", "SUMMARY:Essay"));
  assert.equal(item!.due, "2026-12-04T23:59");
  assert.equal(item!.course, "Other");
  assert.equal(item!.allDay, false);
});

test("rejects links that aren't public Canvas feeds without fetching them", async () => {
  const never = (() => assert.fail("fetched")) as unknown as typeof fetch;
  for (const link of [
    "", "hello", "https://example.com/", "http://school.instructure.com/feeds/calendars/a.ics",
    "https://127.0.0.1/feeds/calendars/a.ics", "https://2130706433/feeds/calendars/a.ics", "https://[::1]/feeds/calendars/a.ics",
    "https://localhost/feeds/calendars/a.ics", "https://db.internal/feeds/calendars/a.ics", "https://a.com:8080/feeds/calendars/a.ics",
  ]) await assert.rejects(fetchFeed(link, never), FeedError, link);
});

test("explains failed fetches and refuses redirects to other places", async () => {
  const redirect = (to: string) => new Response(null, { status: 302, headers: { location: to } });
  for (const response of [
    new Response("", { status: 404 }), new Response("", { status: 503 }), new Response("<html>"),
    redirect("/login"), redirect("https://10.0.0.1/feeds/calendars/a.ics"),
  ]) await assert.rejects(fetchFeed(LINK, replies(response)), FeedError);
  await assert.rejects(fetchFeed(LINK, async () => { throw new TypeError("offline"); }), FeedError);
});

test("accepts a real feed, also as webcal", async () => {
  const body = calendar("DTSTART:20261204T170000Z", "SUMMARY:A");
  assert.equal(await fetchFeed(LINK.replace("https", "webcal"), replies(new Response(body))), body);
});

test("sample data starts today and contains one duplicate", () => {
  const items = parseFeed(shiftSample(readFileSync("sample/canvas.ics", "utf8"), new Date("2026-12-04T12:00:00Z")));
  assert.equal(items.length, 13);
  assert.equal(items[0]!.due, "2026-12-04T23:59");
  assert.equal(items.filter((i) => i.title === "Problem set 4").length, 2);
});
