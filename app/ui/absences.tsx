"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { ABSENCE_LIMIT, absenceSummary, formatHours, readHours, TERM_WEEKS } from "../../lib/absences.ts";
import type { Absence } from "../../lib/absences.ts";
import { setAbsence } from "../../lib/store.ts";
import { Meter } from "./meter.tsx";

const NOTE = {
  ok: "",
  close: "Getting close to the limit",
  over: "Over the limit",
};

/**
 * US-45: how many hours of this course the student can still miss.
 * Read mode shows the answer first; edit mode is entered only when needed.
 */
export function Absences({ course, absence }: { course: string; absence?: Absence }) {
  const [editing, setEditing] = useState(!absence);
  const [error, setError] = useState<string | null>(null);
  const summary = absence && absenceSummary(absence);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const hoursPerWeek = readHours(String(data.get("perWeek")));
    const missed = readHours(String(data.get("missed")) || "0");
    if (!hoursPerWeek || missed === null) {
      setError("Enter class hours per week (more than 0) and hours missed (0 or more).");
      return;
    }
    setAbsence(course, { hoursPerWeek, missed });
    setError(null);
    setEditing(false);
  }

  if (editing || !absence || !summary) {
    return (
      <section className="section-block" aria-label={`${course} absences`}>
        <div className="section-head">
          <h3>Absences</h3>
          {absence && <button type="button" className="text-action" onClick={() => { setEditing(false); setError(null); }}>Cancel</button>}
        </div>
        <form className="absence-form" onSubmit={save} noValidate>
          <div className="fields">
            <label>
              Hours per week
              <input name="perWeek" inputMode="decimal" defaultValue={absence?.hoursPerWeek ?? ""} placeholder="4" />
            </label>
            <label>
              Hours missed
              <input name="missed" inputMode="decimal" defaultValue={absence?.missed ?? ""} placeholder="0" />
            </label>
          </div>
          <p className="hint">The limit is {ABSENCE_LIMIT * 100}% of {TERM_WEEKS} weeks. Hours missed are in the ESIC portal.</p>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="actions"><button className="primary">Save</button></div>
        </form>
      </section>
    );
  }

  const tone = summary.status === "over" ? "urgent" : "ink";
  return (
    <section className="section-block" aria-label={`${course} absences`}>
      <div className="section-head">
        <h3>Absences</h3>
        <button type="button" className="text-action" onClick={() => setEditing(true)}>Update</button>
      </div>
      <div>
        <p className={`stat-value${tone === "urgent" ? " urgent" : ""}`}>
          {formatHours(summary.left)}<span> left</span>
        </p>
        <Meter value={absence.missed} max={summary.allowed} label={`${course} absence hours used`} tone={tone} />
        <p className={`stat-note${tone === "urgent" ? " urgent" : ""}`}>
          {formatHours(absence.missed)} of {formatHours(summary.allowed)} missed · {summary.usedPercent}% of the course
          {NOTE[summary.status] && ` · ${NOTE[summary.status]}`}
        </p>
      </div>
    </section>
  );
}
