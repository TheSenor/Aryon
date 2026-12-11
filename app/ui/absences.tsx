"use client";

import { useT } from "./lang.tsx";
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
  const t = useT();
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
      setError(t.absences.error);
      return;
    }
    setAbsence(course, { hoursPerWeek, missed });
    setError(null);
    setEditing(false);
  }

  const head = (
    <h3>
      {t.absences.title}
      {!editing && <button type="button" className="link-btn" onClick={() => setEditing(true)}>{absence ? t.absences.update : t.absences.track}</button>}
    </h3>
  );

  if (editing) {
    return (
      <section aria-label={`${course}: ${t.absences.title}`}>
        {head}
        <form className="inline-form" onSubmit={save} noValidate>
          <div className="field-row">
            <label className="field">{t.absences.perWeek}<input name="perWeek" inputMode="decimal" defaultValue={absence?.hoursPerWeek ?? ""} aria-describedby="absence-hint" /></label>
            <label className="field">{t.absences.missedSoFar}<input name="missed" inputMode="decimal" defaultValue={absence?.missed ?? ""} /></label>
          </div>
          <p className="hint" id="absence-hint">
            {t.absences.limitHint(Math.round(rules.limit * 100), rules.termWeeks)}
          </p>
          {error && <p className="error" role="alert"><AlertCircle size={16} aria-hidden="true" />{error}</p>}
          <div className="actions">
            <button className="btn primary">{t.panel.save}</button>
            <button type="button" className="btn ghost" onClick={() => { setEditing(false); setError(null); }}>{t.panel.cancel}</button>
          </div>
        </form>
      </section>
    );
  }

  if (!absence || !summary) {
    return <section aria-label={`${course}: ${t.absences.title}`}>{head}<p className="hint">{t.absences.notTracked}</p></section>;
  }

  const tone = summary.status === "ok" ? undefined : "urgent";
  return (
    <section aria-label={`${course}: ${t.absences.title}`}>
      {head}
      <div className="stats">
        <div className="stat">
          <span className="label">{t.absences.canStillMiss}</span>
          <span className={`value${tone ? " urgent" : ""}`}>{formatHours(summary.left)}</span>
        </div>
        <div className="stat">
          <span className="label">{t.absences.missed}</span>
          <span className="value">{formatHours(absence.missed)} <small>{t.absences.of} {formatHours(summary.allowed)}</small></span>
        </div>
      </div>
      <div className="rule-meter" data-tone={tone} style={{ width: "100%", marginTop: "0.75rem" }} role="meter"
        aria-valuemin={0} aria-valuemax={summary.allowed} aria-valuenow={Math.min(absence.missed, summary.allowed)} aria-label={t.absences.used(course)}>
        <span style={{ width: `${Math.min(100, (absence.missed / (summary.allowed || 1)) * 100)}%` }} />
      </div>
      {summary.status !== "ok" && <p className="error" style={{ marginTop: "0.5rem" }}>{summary.status === "over" ? t.absences.over : t.absences.close}</p>}
    </section>
  );
}
