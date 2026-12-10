"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { ABSENCE_LIMIT, absenceSummary, formatHours, readHours, TERM_WEEKS } from "../../lib/absences.ts";
import type { Absence } from "../../lib/absences.ts";
import { setAbsence } from "../../lib/store.ts";

const STATUS = {
  ok: (left: string) => `You can still miss ${left}`,
  close: (left: string) => `Careful: only ${left} left to miss`,
  over: () => "Over the absence limit",
};

/**
 * US-45: how many hours of a course the student can still miss.
 * Hours per week are entered once; hours missed are copied from the ESIC portal.
 */
export function Absences({ course, absence }: { course: string; absence?: Absence }) {
  const [editing, setEditing] = useState(!absence);
  const [error, setError] = useState<string | null>(null);
  const id = course.replace(/\W+/g, "-").toLowerCase();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const hoursPerWeek = readHours(String(data.get("perWeek")));
    const missed = readHours(String(data.get("missed")) || "0");
    if (!hoursPerWeek || missed === null) {
      setError("Enter the class hours per week (more than 0) and the hours you’ve missed (0 or more).");
      return;
    }
    setAbsence(course, { hoursPerWeek, missed });
    setError(null);
    setEditing(false);
  }

  const summary = absence && absenceSummary(absence);

  return (
    <section className="absences" aria-labelledby={`abs-${id}`}>
      <h3 id={`abs-${id}`}>Absences</h3>
      {summary && !editing && (
        <div className="absence-card" data-status={summary.status}>
          <p className="headline">{STATUS[summary.status](formatHours(summary.left))}</p>
          <div className="bar" role="progressbar" aria-label={`${course} absence hours used`}
            aria-valuemin={0} aria-valuemax={summary.allowed} aria-valuenow={Math.min(absence.missed, summary.allowed)}>
            <span style={{ width: `${Math.min(100, (absence.missed / summary.allowed) * 100)}%` }} />
          </div>
          <p className="course">
            {formatHours(absence.missed)} of {formatHours(summary.allowed)} missed · {summary.usedPercent}% of the course (limit {ABSENCE_LIMIT * 100}%)
          </p>
          <button type="button" onClick={() => setEditing(true)}>Update hours</button>
        </div>
      )}
      {editing && (
        <form className="absence-form" onSubmit={save} noValidate>
          <div className="fields">
            <label>
              Class hours per week
              <input name="perWeek" inputMode="decimal" defaultValue={absence?.hoursPerWeek ?? ""} placeholder="4" />
            </label>
            <label>
              Hours missed so far
              <input name="missed" inputMode="decimal" defaultValue={absence?.missed ?? ""} placeholder="0" />
            </label>
          </div>
          <p className="course">
            You can miss {ABSENCE_LIMIT * 100}% of a {TERM_WEEKS} week term. Your hours missed are in the ESIC portal, under each course.
          </p>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="actions">
            <button className="primary">Save</button>
            {absence && <button type="button" onClick={() => setEditing(false)}>Cancel</button>}
          </div>
        </form>
      )}
    </section>
  );
}
