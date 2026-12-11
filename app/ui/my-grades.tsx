"use client";

import { useT } from "./lang.tsx";
import { AlertCircle, X } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { readHours } from "../../lib/absences.ts";
import { formatDue } from "../../lib/dates.ts";
import { courseAverage, formatPercent, formatScore } from "../../lib/grades.ts";
import type { MyGrade, ScaledGrade } from "../../lib/grades.ts";
import type { Item } from "../../lib/items.ts";
import { addMyGrade, removeMyGrade } from "../../lib/store.ts";
import { useApp } from "./shell.tsx";

type Props = { course: string; graded: Item[]; mine: MyGrade[]; scaled: ScaledGrade[] };

/** US-44 and US-54: released Canvas grades and the student's own, with one average. */
export function Grades({ course, graded, mine, scaled }: Props) {
  const { notify } = useApp();
  const t = useT();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const average = courseAverage(scaled);

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    const score = readHours(String(data.get("score")));
    const outOf = readHours(String(data.get("outOf")));
    if (!title || score === null || !outOf || score > outOf) {
      setError(t.grades.error);
      return;
    }
    addMyGrade({ course, title, score, outOf });
    setError(null);
    setAdding(false);
  }

  function remove(grade: MyGrade) {
    removeMyGrade(grade.id);
    notify({ text: t.grades.removed(grade.title), action: { label: t.toast.undo, run: () => addMyGrade({ course: grade.course, title: grade.title, score: grade.score, outOf: grade.outOf }) } });
  }

  return (
    <section aria-label={`${course}: ${t.grades.title}`}>
      <h3>
        <span>{t.grades.title}{average !== null && <> · {t.grades.average} <span className="num" style={{ color: "var(--ink)" }}>{formatPercent(average)}</span></>}</span>
        {!adding && <button type="button" className="link-btn" onClick={() => setAdding(true)}>{t.grades.add}</button>}
      </h3>
      {scaled.length === 0 && !adding && <p className="hint">{t.grades.none}</p>}
      <ul>
        {mine.map((grade) => (
          <li key={grade.id} className="grade-line">
            <div>
              <p>{grade.title}</p>
              <p className="sub">{t.grades.addedByYou}
                <button type="button" className="btn ghost icon small" style={{ width: "1.75rem", minHeight: "1.75rem" }} aria-label={t.grades.remove(grade.title)} onClick={() => remove(grade)}><X size={13} /></button>
              </p>
            </div>
            <span className="num">{formatScore(grade)}</span>
          </li>
        ))}
        {graded.map((item) => (
          <li key={item.id} className="grade-line">
            <div><p>{item.title}</p><p className="sub"><time>{formatDue(item)}</time></p></div>
            <span className="num">{formatScore(item.grade!)}</span>
          </li>
        ))}
      </ul>
      {adding && (
        <form className="inline-form" onSubmit={add} noValidate style={{ marginTop: "0.5rem" }}>
          <label className="field">{t.grades.name}<input name="title" autoComplete="off" placeholder={t.grades.namePlaceholder} /></label>
          <div className="field-row">
            <label className="field">{t.grades.score}<input name="score" inputMode="decimal" /></label>
            <label className="field">{t.grades.outOf}<input name="outOf" inputMode="decimal" defaultValue="10" /></label>
          </div>
          {error && <p className="error" role="alert"><AlertCircle size={16} aria-hidden="true" />{error}</p>}
          <div className="actions">
            <button className="btn primary">{t.grades.addButton}</button>
            <button type="button" className="btn ghost" onClick={() => { setAdding(false); setError(null); }}>{t.panel.cancel}</button>
          </div>
        </form>
      )}
    </section>
  );
}
