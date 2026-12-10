"use client";

import { AlertCircle } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { absenceSummary, formatHours, readHours } from "../../lib/absences.ts";
import type { Absence } from "../../lib/absences.ts";
import { setAbsence } from "../../lib/store.ts";
import { useApp } from "./shell.tsx";

/**
 * US-45: how many hours of this course the student can still miss.
 * The rule (share of a term) comes from Settings, so it fits any university.
 */
export function Absences({ course, absence }: { course: string; absence?: Absence }) {
  const { state } = useApp();
  const rules = state.prefs.absence;
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const summary = absence && absenceSummary(absence, rules);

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

  const head = (
    <h3>
      Absences
      {!editing && <button type="button" className="link-btn" onClick={() => setEditing(true)}>{absence ? "Update" : "Track absences"}</button>}
    </h3>
  );

  if (editing) {
    return (
      <section aria-label={`${course} absences`}>
        {head}
        <form className="inline-form" onSubmit={save} noValidate>
          <div className="field-row">
            <label className="field">Class hours per week<input name="perWeek" inputMode="decimal" defaultValue={absence?.hoursPerWeek ?? ""} aria-describedby="absence-hint" /></label>
            <label className="field">Hours missed so far<input name="missed" inputMode="decimal" defaultValue={absence?.missed ?? ""} /></label>
          </div>
          <p className="hint" id="absence-hint">
            Your limit is {Math.round(rules.limit * 100)}% of a {rules.termWeeks}-week term (change it in Settings). Hours missed are in your university’s attendance record.
          </p>
          {error && <p className="error" role="alert"><AlertCircle size={16} aria-hidden="true" />{error}</p>}
          <div className="actions">
            <button className="btn primary">Save</button>
            <button type="button" className="btn ghost" onClick={() => { setEditing(false); setError(null); }}>Cancel</button>
          </div>
        </form>
      </section>
    );
  }

  if (!absence || !summary) {
    return <section aria-label={`${course} absences`}>{head}<p className="hint">Not tracked. Add your hours to see how many you can still miss.</p></section>;
  }

  const tone = summary.status === "ok" ? undefined : "urgent";
  return (
    <section aria-label={`${course} absences`}>
      {head}
      <div className="stats">
        <div className="stat">
          <span className="label">You can still miss</span>
          <span className={`value${tone ? " urgent" : ""}`}>{formatHours(summary.left)}</span>
        </div>
        <div className="stat">
          <span className="label">Missed</span>
          <span className="value">{formatHours(absence.missed)} <small>of {formatHours(summary.allowed)}</small></span>
        </div>
      </div>
      <div className="rule-meter" data-tone={tone} style={{ width: "100%", marginTop: "0.75rem" }} role="meter"
        aria-valuemin={0} aria-valuemax={summary.allowed} aria-valuenow={Math.min(absence.missed, summary.allowed)} aria-label={`${course} absence hours used`}>
        <span style={{ width: `${Math.min(100, (absence.missed / (summary.allowed || 1)) * 100)}%` }} />
      </div>
      {summary.status !== "ok" && <p className="error" style={{ marginTop: "0.5rem" }}>{summary.status === "over" ? "Over the limit" : "Getting close to the limit"}</p>}
    </section>
  );
}
