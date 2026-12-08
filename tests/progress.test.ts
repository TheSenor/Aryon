import assert from "node:assert/strict";
import { test } from "node:test";
import type { Item } from "../lib/items.ts";
import { courseProgress } from "../lib/progress.ts";

let next = 0;
const item = (over: Partial<Item>): Item => ({
  id: String(next++), title: "Essay", course: "Marketing", due: "2026-12-04T17:00:00.000Z",
  allDay: false, source: "canvas", url: null, done: false, ...over,
});

test("a course with 8 of 10 assignments done shows 80%", () => {
  const items = Array.from({ length: 10 }, (_, i) => item({ done: i < 8 }));
  assert.deepEqual(courseProgress(items), [{ course: "Marketing", done: 8, total: 10, percent: 80 }]);
});

test("each course is counted on its own and listed by name", () => {
  const items = [
    item({ course: "Marketing", done: true }),
    item({ course: "Finance" }),
    item({ course: "Finance", done: true }),
    item({ course: "Finance" }),
  ];
  assert.deepEqual(courseProgress(items).map((c) => [c.course, c.done, c.total, c.percent]), [
    ["Finance", 1, 3, 33],
    ["Marketing", 1, 1, 100],
  ]);
});

test("manual tasks do not count as course assignments", () => {
  const items = [item({ done: true }), item({ source: "manual", done: false }), item({ course: "Own", source: "manual" })];
  assert.deepEqual(courseProgress(items), [{ course: "Marketing", done: 1, total: 1, percent: 100 }]);
});

test("no assignments means no courses", () => {
  assert.deepEqual(courseProgress([]), []);
});
