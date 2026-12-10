"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { readHours } from "../../lib/absences.ts";
import { formatDue } from "../../lib/dates.ts";
import { courseAverage, formatPercent, formatScore } from "../../lib/grades.ts";
import type { MyGrade, ScaledGrade } from "../../lib/grades.ts";
import type { Item } from "../../lib/items.ts";
import { addMyGrade, removeMyGrade } from "../../lib/store.ts";

type Props = { course: string; graded: Item[]; mine: MyGrade[]; scaled: ScaledGrade[] };

/** US-44 and US-54: released Canvas grades and the student's own, with one average. */
export function Grades({ course, graded, mine, scaled }: Props) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const average = courseAverage(scaled);
  const count = scaled.length;

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    const score = readHours(String(data.get("score")));
    const outOf = readHours(String(data.get("outOf")));
    if (!title || score === null || !outOf || score > outOf) {
      setError("Give it a name, and a score between 0 and the maximum.");
      return;
    }
    addMyGrade({ course, title, score, outOf });
    setError(null);
    setAdding(false);
  }

  if (count === 0 && !adding) {
    return (
      <section className="section-block" aria-label={`${course} grades`}>
        <div className="section-head">
          <h3>Grades</h3>
          <button type="button" className="text-action" onClick={() => setAdding(true)}>Add a grade</button>
        </div>
      </section>
    );
  }

  return (
    <section className="section-block" aria-label={`${course} grades`}>
      <div className="section-head">
        <h3>Grades</h3>
        {average !== null && <span className="meta-note">Average {formatPercent(average)}</span>}
      </div>
      <ul>
        {mine.map((grade) => (
          <li key={grade.id} className="row grade-row">
            <div>
              <p className="name">{grade.title}</p>
              <p className="sub">Added by you · <button type="button" className="text-action" onClick={() => removeMyGrade(grade.id)}>Remove</button></p>
            </div>
            <p className="score">{formatScore(grade)}</p>
          </li>
        ))}
        {graded.map((item) => (
          <li key={item.id} className="row grade-row">
            <div>
              <p className="name">{item.title}</p>
              <p className="sub">{formatDue(item)}</p>
            </div>
            <p className="score">{formatScore(item.grade!)}</p>
          </li>
        ))}
      </ul>
      {adding ? (
        <form className="grade-form" onSubmit={add} noValidate>
          <label>Name<input name="title" autoComplete="off" placeholder="Midterm" /></label>
          <div className="fields">
            <label>Score<input name="score" inputMode="decimal" placeholder="7.5" /></label>
            <label>Out of<input name="outOf" inputMode="decimal" defaultValue="10" /></label>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="actions">
            <button className="primary">Add grade</button>
            <button type="button" className="text-action" onClick={() => { setAdding(false); setError(null); }}>Cancel</button>
          </div>
        </form>
      ) : (
        <button type="button" className="text-action" onClick={() => setAdding(true)}>Add a grade</button>
      )}
    </section>
  );
}
