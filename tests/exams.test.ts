import assert from "node:assert/strict";
import { test } from "node:test";
import { HOUR } from "../lib/dates.ts";
import { coursesToStudy, daysLeftLabel, isExam, upcomingExams } from "../lib/exams.ts";
import type { Item } from "../lib/items.ts";

const NOW = new Date(2026, 11, 10, 12, 0).getTime();
let next = 0;
const item = (over: Partial<Item>): Item => ({
  id: String(next++), title: "Essay", course: "Law", due: new Date(NOW + 48 * HOUR).toISOString(),
  allDay: false, source: "canvas", url: null, done: false, ...over,
});

test("exam words in English and Spanish are spotted, but not inside other words", () => {
  for (const title of ["Final exam", "Midterm quiz", "Test 2", "Examen parcial", "Exámenes finales", "Prueba de nivel", "QUIZZES week 3"]) {
    assert.ok(isExam({ title }), title);
  }
  for (const title of ["Final report", "Contest entry", "Latest news", "Examples sheet", "Parcialmente"]) {
    assert.ok(!isExam({ title }), title);
  }
});

test("a quiz from the Canvas API counts even without an exam word", () => {
  assert.ok(isExam({ title: "Unit 4 check", kind: "exam" }));
});

test("upcoming exams are listed nearest first with whole days left", () => {
  const items = [
    item({ title: "Final exam", course: "Finance", due: new Date(2026, 11, 25, 9, 0).toISOString() }),
    item({ title: "Midterm quiz", course: "Data", due: new Date(2026, 11, 11, 8, 0).toISOString() }),
    item({ title: "Essay" }),
  ];
  assert.deepEqual(upcomingExams(items, NOW).map((e) => [e.item.title, e.daysLeft]), [["Midterm quiz", 1], ["Final exam", 15]]);
});

test("done, past and far-off exams are left out", () => {
  const items = [
    item({ title: "Exam A", done: true }),
    item({ title: "Exam B", due: new Date(NOW - HOUR).toISOString() }),
    item({ title: "Exam C", due: new Date(NOW + 40 * 24 * HOUR).toISOString() }),
  ];
  assert.deepEqual(upcomingExams(items, NOW), []);
});

test("courses to study follow the order of their next exam, once each", () => {
  const exams = upcomingExams([
    item({ title: "Exam 2", course: "Finance", due: new Date(NOW + 72 * HOUR).toISOString() }),
    item({ title: "Exam 1", course: "Data", due: new Date(NOW + 24 * HOUR).toISOString() }),
    item({ title: "Exam 3", course: "Data", due: new Date(NOW + 96 * HOUR).toISOString() }),
  ], NOW);
  assert.deepEqual(coursesToStudy(exams), ["Data", "Finance"]);
});

test("days left read naturally", () => {
  assert.deepEqual([0, 1, 5].map(daysLeftLabel), ["Today", "Tomorrow", "In 5 days"]);
});
