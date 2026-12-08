import assert from "node:assert/strict";
import { test } from "node:test";
import { HOUR } from "../lib/dates.ts";
import type { Item } from "../lib/items.ts";
import { dueIn, priorityOf, topPriorities } from "../lib/priorities.ts";

const NOW = Date.parse("2026-12-08T12:00:00.000Z");
const inHours = (hours: number) => new Date(NOW + hours * HOUR).toISOString();

let next = 0;
const item = (over: Partial<Item>): Item => ({
  id: String(next++), title: "Essay", course: "Marketing", due: inHours(10),
  allDay: false, source: "canvas", url: null, done: false, ...over,
});

test("with more than 3 unfinished tasks, only the 3 nearest are shown, nearest first", () => {
  const items = [40, 5, 100, 20, 2].map((h) => item({ title: `In ${h}h`, due: inHours(h) }));
  assert.deepEqual(topPriorities(items, NOW).map((r) => r.item.title), ["In 2h", "In 5h", "In 20h"]);
});

test("late work comes before everything else and is marked Overdue", () => {
  const ranked = topPriorities([item({ title: "Soon", due: inHours(1) }), item({ title: "Late", due: inHours(-3) })], NOW);
  assert.deepEqual(ranked.map((r) => [r.item.title, r.status, r.priority]), [
    ["Late", "Overdue", "High"],
    ["Soon", "To do", "High"],
  ]);
});

test("done tasks and work more than a week late are left out", () => {
  const items = [
    item({ title: "Finished", due: inHours(1), done: true }),
    item({ title: "Old", due: inHours(-8 * 24) }),
    item({ title: "Mine", source: "manual", due: inHours(30) }),
  ];
  assert.deepEqual(topPriorities(items, NOW).map((r) => r.item.title), ["Mine"]);
});

test("priority is High within 24 hours, Medium within 72 and Low after", () => {
  assert.deepEqual([23, 24, 71, 72].map((h) => priorityOf({ due: inHours(h) }, NOW)), ["High", "Medium", "Medium", "Low"]);
});

test("how soon is said in plain words", () => {
  const now = new Date(2026, 11, 8, 10, 0);
  const at = (day: number, hour: number) => ({ due: new Date(2026, 11, day, hour, 0).toISOString() });
  assert.deepEqual(
    [at(8, 9), at(8, 15), at(8, 23), at(9, 12), at(11, 18)].map((d) => dueIn(d, now)),
    ["Late", "Due today", "Due tonight", "Due tomorrow", "Due in 3 days"],
  );
});

test("nothing to do means an empty list", () => {
  assert.deepEqual(topPriorities([], NOW), []);
});
