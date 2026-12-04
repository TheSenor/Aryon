import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeImport, tidy } from "../lib/items.ts";
import type { Item } from "../lib/items.ts";

const item = (over: Partial<Item>): Item => ({
  id: "1", title: "Essay", course: "Marketing", due: "2026-12-04T17:00:00.000Z",
  allDay: false, source: "canvas", url: null, done: false, ...over,
});

test("same title, course and due date become one item", () => {
  const items = tidy([
    item({}),
    item({ id: "2", title: " essay " }),
    item({ id: "3", course: "Finance" }),
    item({ id: "4", due: "2026-12-05T17:00:00.000Z" }),
  ]);
  assert.deepEqual(items.map((i) => i.id), ["1", "3", "4"]);
});

test("items are sorted from nearest to farthest", () => {
  const items = tidy([item({ id: "b", due: "2026-12-09T10:00:00Z" }), item({ id: "a", due: "2026-12-04T23:59" })]);
  assert.deepEqual(items.map((i) => i.id), ["a", "b"]);
});

test("importing again keeps done states and manual tasks, and drops items Canvas removed", () => {
  const before = [
    item({ id: "moved", done: true }),
    item({ id: "gone", title: "Cancelled" }),
    item({ id: "mine", title: "Buy book", source: "manual", done: true }),
  ];
  const { source, done, ...moved } = item({ id: "moved", due: "2026-12-06T17:00:00.000Z" });
  const after = mergeImport(before, [moved]);
  assert.deepEqual(after.map((i) => [i.id, i.done]), [["mine", true], ["moved", true]]);
});
