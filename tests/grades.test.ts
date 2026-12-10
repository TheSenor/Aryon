import assert from "node:assert/strict";
import { test } from "node:test";
import { allGrades, courseAverage, courseGrade, formatPercent, formatScore, gradedWork } from "../lib/grades.ts";
import type { Item } from "../lib/items.ts";

const item = (over: Partial<Item>): Item => ({
  id: over.title ?? "x", title: "Essay", course: "Law", due: "2026-12-01T10:00:00Z",
  allDay: false, source: "canvas", url: null, done: true, ...over,
});

test("course grades read like Canvas shows them", () => {
  assert.equal(formatPercent(84.5), "84.5%");
  assert.equal(formatPercent(90), "90%");
  assert.equal(formatPercent(77.777), "77.8%");
});

test("assignment grades show the score out of the maximum", () => {
  assert.equal(formatScore({ score: 8.5, outOf: 10 }), "8.5 / 10");
  assert.equal(formatScore({ score: 3, outOf: null }), "3 points");
});

test("a hidden course total is told apart from a calendar link with no grades", () => {
  const grades = [{ course: "Law", score: null }, { course: "Finance", score: 71 }];
  assert.equal(courseGrade(grades, "Law"), null);
  assert.equal(courseGrade(grades, "Finance"), 71);
  assert.equal(courseGrade(grades, "History"), undefined);
});

test("only released grades of that course are listed, most recent first", () => {
  const items = [
    item({ title: "Old", due: "2026-11-01T10:00:00Z", grade: { score: 5, outOf: 10 } }),
    item({ title: "New", due: "2026-12-01T10:00:00Z", grade: { score: 9, outOf: 10 } }),
    item({ title: "Not released" }),
    item({ title: "Other course", course: "Finance", grade: { score: 7, outOf: 10 } }),
  ];
  assert.deepEqual(gradedWork(items, "Law").map((i) => i.title), ["New", "Old"]);
});

test("the course average mixes Canvas grades and your own, each as a percentage", () => {
  const items = [
    item({ title: "Lab", grade: { score: 8, outOf: 10 } }),
    item({ title: "No maximum", grade: { score: 3, outOf: null } }),
  ];
  const mine = [{ id: "g1", course: "Law", title: "Oral exam", score: 6, outOf: 20 }, { id: "g2", course: "Finance", title: "x", score: 1, outOf: 1 }];
  const scaled = allGrades(items, mine, "Law");
  assert.deepEqual(scaled.map((g) => [g.title, g.mine]), [["Oral exam", true], ["Lab", false]]);
  assert.equal(courseAverage(scaled), 55);
  assert.equal(courseAverage([]), null);
});
