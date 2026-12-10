import assert from "node:assert/strict";
import { test } from "node:test";
import { absenceSummary } from "../lib/absences.ts";
import { alerts, focusMinutesFor, focusMinutesOn, remindersDue } from "../lib/alerts.ts";
import { dateField } from "../lib/dates.ts";
import type { Item } from "../lib/items.ts";
import { dailyBriefing, parseQuickAdd, rankItems, scoreItem, sevenDaysFrom, suggestStudyDays, weekLoad } from "../lib/planner.ts";

// Thursday 10 Dec 2026, 09:00 local time.
const now = new Date(2026, 11, 10, 9, 0);
const at = (days: number, hours = 12) => new Date(2026, 11, 10 + days, hours, 0).toISOString();
const item = (id: string, title: string, due: string, extra: Partial<Item> = {}): Item => ({
  id, title, course: "Corporate Finance", due, allDay: false, source: "canvas", url: null, done: false, ...extra,
});

test("smart priority puts overdue first, then the nearest deadline, and says why", () => {
  const ranked = rankItems([
    item("later", "Essay", at(5)),
    item("late", "Lab", at(-1)),
    item("soon", "Problem set", at(0, 20)),
    item("old", "Ancient", at(-30)),
    item("done", "Done", at(0, 20), { done: true }),
  ], {}, now.getTime());
  assert.deepEqual(ranked.map((entry) => entry.item.id), ["late", "soon", "later"]);
  assert.equal(ranked[0].reasons[0].label, "Overdue");
  assert.equal(ranked[1].reasons[0].label, "Due within 24 hours");
});

test("exams and the student's own plan raise an item, with the reason shown", () => {
  const exam = scoreItem(item("exam", "Midterm quiz", at(4)), now.getTime());
  const essay = scoreItem(item("essay", "Essay", at(4)), now.getTime());
  assert.ok(exam.score > essay.score);
  assert.ok(exam.reasons.some((reason) => reason.label === "Exam: needs study time"));
  const planned = scoreItem(item("essay", "Essay", at(4)), now.getTime(), { day: dateField(now) });
  assert.ok(planned.score > essay.score);
  assert.ok(planned.reasons.some((reason) => reason.label === "Planned for today"));
});

test("week load counts deadlines, planned work and steps per day, and marks heavy days", () => {
  const days = sevenDaysFrom(now);
  const items = [item("a", "A", at(1)), item("b", "B", at(1, 14)), item("c", "C", at(1, 16)), item("d", "D", at(4))];
  const load = weekLoad(items, { d: { day: dateField(days[2]), steps: [{ id: "s", title: "Outline", done: false, day: dateField(days[0]) }] } }, days);
  assert.equal(load[1].due.length, 3);
  assert.equal(load[1].heavy, true);
  assert.equal(load[2].planned[0].id, "d");
  assert.equal(load[0].steps[0].step.title, "Outline");
  assert.equal(load[4].planned.length, 0, "an item due that day is not also listed as planned there");
});

test("study plan picks up to three light days before the exam, never the exam day", () => {
  const exam = item("exam", "Final exam", at(5, 9));
  const busy = [item("x", "X", at(1)), item("y", "Y", at(1, 15))];
  const days = suggestStudyDays(exam, [exam, ...busy], {}, now.getTime());
  assert.equal(days.length, 3);
  assert.ok(!days.includes(dateField(new Date(2026, 11, 11))), "skips the busy day");
  assert.ok(days.every((day) => day < dateField(new Date(2026, 11, 15))));
  assert.deepEqual(days, [...days].sort());
  assert.deepEqual(suggestStudyDays(item("e", "Exam", at(0, 18)), [], {}, now.getTime()), []);
});

test("the daily briefing states facts from the data", () => {
  const briefing = dailyBriefing([item("soon", "Problem set 4", at(0, 20)), item("exam", "Midterm quiz", at(4))], {}, now, 25);
  assert.equal(briefing.greeting, "Good morning");
  assert.equal(briefing.headline, "1 deadline in the next 48 hours. Start with Problem set 4.");
  assert.ok(briefing.lines.some((line) => line.startsWith("Midterm quiz (Corporate Finance) is in 4 days")));
  assert.ok(briefing.lines.includes("25 minutes of focus so far today."));
  assert.equal(dailyBriefing([], {}, now).headline, "Nothing is due. Your week is clear.");
});

test("quick add reads dates, times and the course from one line", () => {
  const courses = ["Marketing Plan", "Corporate Finance"];
  assert.deepEqual(parseQuickAdd("Essay draft fri 18:00 #marketing", courses, now), { title: "Essay draft", course: "Marketing Plan", due: "2026-12-11T18:00" });
  assert.deepEqual(parseQuickAdd("Read chapter 3 tomorrow", courses, now), { title: "Read chapter 3", course: null, due: "2026-12-11T23:59" });
  assert.deepEqual(parseQuickAdd("Call tutor 6pm #fin", courses, now), { title: "Call tutor", course: "Corporate Finance", due: "2026-12-10T18:00" });
  assert.equal(parseQuickAdd("Project 3 jan", courses, now).due, "2027-01-03T23:59");
  assert.equal(parseQuickAdd("Slides 14/12 9am", courses, now).due, "2026-12-14T09:00");
  assert.deepEqual(parseQuickAdd("Chapter 12 notes", courses, now), { title: "Chapter 12 notes", course: null, due: null });
});

test("alerts cover overdue work, the 24 hour reminder, close exams and absences", () => {
  const list = alerts([
    item("late", "Lab", at(-1)),
    item("soon", "Problem set", at(0, 20)),
    item("exam", "Midterm quiz", at(2)),
    item("far", "Essay", at(6)),
  ], { "Corporate Finance": { hoursPerWeek: 4, missed: 10 } }, now.getTime());
  assert.deepEqual(list.map((alert) => alert.kind), ["overdue", "due-soon", "exam", "absence"]);
  assert.equal(list[1].detail, "Due in 11 hours");
  assert.deepEqual(remindersDue([item("soon", "P", at(0, 20)), item("far", "E", at(3))], [], now.getTime()).map((i) => i.id), ["soon"]);
  assert.deepEqual(remindersDue([item("soon", "P", at(0, 20))], ["soon"], now.getTime()), []);
});

test("absence rules can be changed for another university", () => {
  assert.equal(absenceSummary({ hoursPerWeek: 4, missed: 0 }).allowed, 12);
  assert.equal(absenceSummary({ hoursPerWeek: 4, missed: 0 }, { termWeeks: 12, limit: 0.25 }).allowed, 12);
  assert.equal(absenceSummary({ hoursPerWeek: 2, missed: 0 }, { termWeeks: 10, limit: 0.1 }).allowed, 2);
});

test("focus minutes add up per day and per task", () => {
  const sessions = [
    { id: "1", itemId: "a", start: new Date(2026, 11, 10, 8).toISOString(), minutes: 25 },
    { id: "2", itemId: null, start: new Date(2026, 11, 10, 10).toISOString(), minutes: 50 },
    { id: "3", itemId: "a", start: new Date(2026, 11, 9, 10).toISOString(), minutes: 25 },
  ];
  assert.equal(focusMinutesOn(sessions, now), 75);
  assert.equal(focusMinutesFor(sessions, "a"), 50);
});
