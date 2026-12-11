import assert from "node:assert/strict";
import { test } from "node:test";
import { courseIdentity, extendCourseOrder } from "../lib/course-identity.ts";
import { isExam, upcomingExams } from "../lib/exams.ts";
import { parseFeed } from "../lib/feed.ts";
import { mergeImport } from "../lib/items.ts";
import type { Item } from "../lib/items.ts";
import { simulateCanvas, toItem } from "../lib/canvas.ts";

const item = (id: string, title: string, due: string): Item => ({
  id, title, course: "Marketing Plan", due, allDay: false, source: "canvas", url: null, done: false,
});

test("course markers survive refreshed, completed and newly added courses, including legacy stores", () => {
  const saved = extendCourseOrder([], [{ course: "Writing" }, { course: "Math" }]);
  assert.deepEqual(saved, ["Math", "Writing"]);
  assert.deepEqual(extendCourseOrder(saved, [{ course: "Art" }, { course: "Math" }]), ["Math", "Writing", "Art"]);
  const markers = Array.from({ length: 60 }, (_, i) => courseIdentity(i));
  assert.equal(new Set(markers.map(marker => marker.hue)).size, 60);
  assert.equal(new Set(markers.map(marker => `${marker.icon} ${marker.hue}`)).size, 60);
  assert.equal(new Set(markers.slice(0, 16).map(marker => marker.icon)).size, 16);
});

test("Focus shows upcoming unfinished exams in date order and does not misclassify a final report", () => {
  const midterm = item("one", "Midterm quiz", "2026-06-05T12:00Z");
  const exam = item("two", "Examen de historia", "2026-06-04T12:00Z");
  assert.deepEqual(upcomingExams([midterm, exam, { ...exam, done: true }, { ...exam, due: "2025-01-01" },
    { ...exam, title: "Final report" }], Date.parse("2026-06-03")).map(exam => exam.item.id), ["two", "one"]);
  assert.equal(isExam({ title: "Assessment 2", kind: "exam" }), true);
  assert.equal(isExam({ title: "Final report" }), false);
});

test("calendar previews retain supplied paragraphs and distinguish unavailable data from sample grades", () => {
  const calendar = ["BEGIN:VCALENDAR", "BEGIN:VEVENT", "UID:event-assignment-101", "DTSTART:20260605T120000Z",
    "SUMMARY:Reading [Marketing Plan]", "DESCRIPTION:Read the case.\\n\\nExplain the outcome.",
    "CATEGORIES:Exam", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const [entry] = parseFeed(calendar);
  assert.equal(entry.brief, "Read the case.");
  assert.equal(entry.instructions, "Explain the outcome.");
  assert.equal(entry.kind, "exam");
  assert.equal(entry.submissionRequirements, undefined);
  assert.equal(entry.grade, undefined);
  const demo = simulateCanvas([entry, { ...entry, id: "two", course: "Statistics" }], Date.parse("2026-06-05"));
  assert.equal(demo.grades[0].score, 92);
  const graded = demo.items.find(item => item.grade);
  assert.ok(graded);
  assert.equal(mergeImport([], demo.items).find(item => item.id === graded.id)?.done, true);
  assert.equal(entry.grade, undefined);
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

test("Canvas API previews receive the teacher's description, submission methods and file extensions", () => {
  const assignment = { id: "7", name: "Coursework", due_at: "2026-06-05T12:00Z",
    description: "<p>Choose an industry.</p><p>Compare the sources.</p>",
    submission_types: ["online_upload"], allowed_extensions: ["pdf", "docx"],
    submission: { score: 0, posted_at: "2026-06-06" }, points_possible: 10 };
  const entry = toItem(assignment, "History");
  assert.equal(entry?.descriptionHtml, assignment.description);
  assert.equal(entry?.submissionRequirements, "File upload. Accepted files: PDF, DOCX");
  assert.deepEqual(entry?.grade, { score: 0, outOf: 10 });
  assert.equal(toItem({ ...assignment, submission: { score: 7, posted_at: null } }, "History")?.grade, undefined);
});
