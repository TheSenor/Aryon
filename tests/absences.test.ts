import assert from "node:assert/strict";
import { test } from "node:test";
import { absenceSummary, formatHours, readHours } from "../lib/absences.ts";

test("4 hours a week allows 12 hours over 15 weeks (David's rule)", () => {
  assert.deepEqual(absenceSummary({ hoursPerWeek: 4, missed: 2 }), { total: 60, allowed: 12, left: 10, usedPercent: 3.3, status: "ok" });
});

test("courses with other hours per week get their own limit", () => {
  assert.equal(absenceSummary({ hoursPerWeek: 1.5, missed: 0 }).allowed, 4.5);
  assert.equal(absenceSummary({ hoursPerWeek: 6, missed: 0 }).allowed, 18);
});

test("it warns when three quarters are used, and says when the limit is passed", () => {
  assert.equal(absenceSummary({ hoursPerWeek: 4, missed: 9 }).status, "close");
  assert.equal(absenceSummary({ hoursPerWeek: 4, missed: 12 }).status, "close");
  const over = absenceSummary({ hoursPerWeek: 4, missed: 13 });
  assert.deepEqual([over.status, over.left], ["over", 0]);
});

test("hours can be typed with a comma, like the ESIC portal shows them", () => {
  assert.equal(readHours("2,5"), 2.5);
  assert.equal(readHours(" 4 "), 4);
  assert.equal(readHours(""), null);
  assert.equal(readHours("-1"), null);
  assert.equal(readHours("abc"), null);
  assert.equal(formatHours(12), "12 h");
  assert.equal(formatHours(2.25), "2.3 h");
});
