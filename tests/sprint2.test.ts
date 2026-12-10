import assert from "node:assert/strict";
import { test } from "node:test";
import { courseIdentity, extendCourseOrder } from "../lib/course-identity.ts";
import { isExam, upcomingExams } from "../lib/exams.ts";
import { parseFeed } from "../lib/feed.ts";
import { mergeImport } from "../lib/items.ts";
import type { Item } from "../lib/items.ts";
import { sampleImport } from "../sample/assignment-details.ts";

const item = (id: string, title: string, due: string): Item => ({
  id, title, course: "Marketing Plan", due, allDay: false, source: "canvas", url: null, done: false,
});

test("course markers survive refreshed, completed and newly added courses, including legacy stores", () => {
  const saved = extendCourseOrder([], [{ course: "Writing" }, { course: "Math" }]);
  assert.deepEqual(saved, ["Math", "Writing"]);
  assert.deepEqual(extendCourseOrder(saved, [{ course: "Art" }, { course: "Math" }]), ["Math", "Writing", "Art"]);
  const markers = Array.from({ length: 60 }, (_, i) => courseIdentity(i));
  assert.equal(new Set(markers.map(marker => marker.hue)).size, 60);
  assert.equal(new Set(markers.map(marker => marker.emoji)).size, 60);
});

test("Focus shows upcoming unfinished exams in date order and does not misclassify a final report", () => {
  const midterm = item("one", "Midterm quiz", "2026-06-05T12:00Z");
  const exam = item("two", "Examen de historia", "2026-06-04T12:00Z");
  assert.deepEqual(upcomingExams([midterm, exam, { ...exam, done: true }, { ...exam, due: "2025-01-01" },
    { ...exam, title: "Final report" }], Date.parse("2026-06-03")).map(i => i.id), ["two", "one"]);
  assert.equal(isExam({ title: "Assessment 2", isExam: true }), true);
  assert.equal(isExam({ title: "Exam preparation", isExam: false }), false);
});

test("calendar previews retain supplied paragraphs and distinguish unavailable data from sample grades", () => {
  const calendar = ["BEGIN:VCALENDAR", "BEGIN:VEVENT", "UID:event-assignment-101", "DTSTART:20260605T120000Z",
    "SUMMARY:Reading [Marketing Plan]", "DESCRIPTION:Read the case.\\n\\nExplain the outcome.",
    "CATEGORIES:Exam", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const [entry] = parseFeed(calendar);
  assert.equal(entry.brief, "Read the case.");
  assert.equal(entry.instructions, "Explain the outcome.");
  assert.equal(entry.isExam, true);
  assert.equal(entry.submissionRequirements, undefined);
  assert.equal(entry.grade, undefined);
  const demo = sampleImport([entry, { ...entry, id: "event-assignment-113", title: "Earlier work" }]);
  assert.equal(demo.courseGrades[0].grade, "80%");
  assert.equal(demo.items[1].grade, "8 / 10");
  assert.equal(mergeImport([], demo.items).find(i => i.id === "event-assignment-113")?.done, true);
  assert.equal(entry.submissionRequirements, undefined);
});

test("preview fields use the instructions and submission requirements published in a real-feed format", () => {
  const [entry] = parseFeed(["BEGIN:VCALENDAR", "BEGIN:VEVENT", "UID:event-assignment-7",
    "DTSTART:20260605T120000Z", "SUMMARY:Reading [History]",
    "DESCRIPTION:Read the chapter.\\nInstructions: Compare the sources.\\nSubmission requirements: PDF.",
    "END:VEVENT", "END:VCALENDAR"].join("\r\n"));
  assert.equal(entry.brief, "Read the chapter.");
  assert.equal(entry.instructions, "Compare the sources.");
  assert.equal(entry.submissionRequirements, "PDF.");
});
