import assert from "node:assert/strict";
import { test } from "node:test";
import { isExam } from "../lib/exams.ts";
import type { Item } from "../lib/items.ts";
import { mergeImport } from "../lib/items.ts";
import { daysLabel, daysUntil, guessType, taskStatus, taskType } from "../lib/task-types.ts";

const NOW = new Date(2026, 11, 10, 12, 0);
const item = (title: string, extra: Partial<Item> = {}): Item => ({
  id: title, title, course: "Marketing", due: "2026-12-14T18:00", allDay: false, source: "canvas", url: null, done: false, ...extra,
});

test("the title suggests the type, in English and Spanish", () => {
  assert.equal(guessType(item("Second Midterm")), "exam");
  assert.equal(guessType(item("Examen GRDB GA")), "exam");
  assert.equal(guessType(item("Presentación Proyecto final")), "presentation");
  assert.equal(guessType(item("Presentation PROJECT MANAGEMENT")), "presentation");
  assert.equal(guessType(item("Group work delivery doc")), "project");
  assert.equal(guessType(item("ENTREGA TEXTO - TRABAJO OBLIGATORIO")), "project");
  assert.equal(guessType(item("Problem set 4")), "assignment");
  assert.equal(guessType(item("Final report")), "assignment");
});

test("a Canvas quiz is an exam whatever its title", () => {
  assert.equal(guessType(item("Week 3 check-in", { kind: "exam" })), "exam");
});

test("the student's choice wins over the guess, for exams too", () => {
  assert.equal(taskType(item("Second Midterm", { type: "project" })), "project");
  assert.equal(isExam(item("Second Midterm", { type: "project" })), false);
  assert.equal(isExam(item("Reading", { type: "exam" })), true);
});

test("the chosen type survives a new Canvas import", () => {
  const [kept] = mergeImport([item("Reading", { type: "presentation" })], [{ id: "Reading", title: "Reading", course: "Marketing", due: "2026-12-14T18:00", allDay: false, url: null }]);
  assert.equal(kept.type, "presentation");
});

test("status: done, late, in progress or not started", () => {
  assert.equal(taskStatus(item("A", { done: true }), undefined, 0, NOW), "done");
  assert.equal(taskStatus(item("A", { due: "2026-12-09T18:00" }), undefined, 0, NOW), "late");
  assert.equal(taskStatus(item("A"), undefined, 25, NOW), "in-progress");
  assert.equal(taskStatus(item("A"), { steps: [{ id: "s", title: "Outline", done: true }] }, 0, NOW), "in-progress");
  assert.equal(taskStatus(item("A"), { day: "2026-12-12" }, 0, NOW), "not-started");
});

test("days until due, in words", () => {
  assert.equal(daysUntil(item("A"), NOW), 4);
  assert.equal(daysLabel(daysUntil(item("A"), NOW)), "4 days");
  assert.equal(daysLabel(0), "Today");
  assert.equal(daysLabel(1), "Tomorrow");
  assert.equal(daysLabel(-2), "2 days late");
});
