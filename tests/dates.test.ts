import assert from "node:assert/strict";
import { test } from "node:test";

process.env.TZ = "Europe/Madrid";
const { formatDue, nextSevenDays } = await import("../lib/dates.ts");

test("dates show weekday, date and local time", () => {
  assert.equal(formatDue({ due: "2025-12-04T22:59:00.000Z", allDay: false }), "Thu 4 Dec, 23:59");
  assert.equal(formatDue({ due: "2025-12-04T23:59", allDay: false }), "Thu 4 Dec, 23:59");
  assert.equal(formatDue({ due: "2025-12-04T23:59", allDay: true }), "Thu 4 Dec, all day");
});

test("a week is seven different days, even when the clocks change", () => {
  const days = nextSevenDays(new Date("2026-10-23T22:30:00.000Z")).map((d) => d.getDate());
  assert.deepEqual(days, [24, 25, 26, 27, 28, 29, 30]);
});
