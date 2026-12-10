"use client";

import { ChevronRight } from "lucide-react";
import { formatDue } from "../../lib/dates.ts";
import { allGrades, courseGrade, formatPercent, gradedWork } from "../../lib/grades.ts";
import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import { courseProgress } from "../../lib/progress.ts";
import type { CourseProgress } from "../../lib/progress.ts";
import { Absences } from "../ui/absences.tsx";
import { Grades } from "../ui/my-grades.tsx";
import { useApp } from "../ui/shell.tsx";
import { CourseTag, NO_COURSE, TaskRow } from "../ui/task.tsx";

/** Courses: one catalogue row per course. Open one for its work, grades and absences. */
export default function Courses() {
  const { state, open } = useApp();
  const progress = new Map(courseProgress(state.items).map((p) => [p.course, p]));
  const names = [...new Set([...state.items.map((item) => item.course), ...state.grades.map((grade) => grade.course)])]
    .filter((name) => name && name !== NO_COURSE)
    .sort((a, b) => a.localeCompare(b));
  const loose = open.filter((item) => !item.course || item.course === NO_COURSE);

  return (
    <div className="page">
      <header className="page-head">
        <h1>Courses</h1>
        <p className="lede">Progress counts the Canvas assignments you’ve marked done.</p>
      </header>
      {names.length === 0 && <p className="empty-line">No courses yet.</p>}
      <div style={{ borderTop: "1px solid var(--rule)" }}>
        {names.map((name) => <Course key={name} name={name} items={open.filter((item) => item.course === name)} progress={progress.get(name)} />)}
      </div>
      {loose.length > 0 && (
        <section className="section" aria-labelledby="loose-title">
          <h2 className="section-title" id="loose-title">Not linked to a course <span className="num">{loose.length}</span></h2>
          <ul className="rows">{loose.map((item) => <li key={item.id}><TaskRow item={item} hideCourse /></li>)}</ul>
        </section>
      )}
    </div>
  );
}

function Course({ name, items, progress }: { name: string; items: Item[]; progress?: CourseProgress }) {
  const { state, now } = useApp();
  const grade = courseGrade(state.grades, name);
  const past = items.filter((item) => dueTime(item) < now.getTime());
  const upcoming = items.filter((item) => dueTime(item) >= now.getTime());
  const next = upcoming[0];
  const mine = state.myGrades.filter((g) => g.course === name);
  return (
    <details className="course">
      <summary>
        <ChevronRight size={16} className="chev" aria-hidden="true" />
        <span className="cname">
          <strong><CourseTag course={name} /></strong>
          <span>{next ? <>Next: {next.title} · <time>{formatDue(next)}</time></> : "Nothing due"}</span>
        </span>
        <span className="cstat">
          {progress && progress.total > 0 && (
            <>
              <span><span className="num">{progress.done}/{progress.total}</span> done</span>
              {progress.done > 0 && <span className="rule-meter" aria-hidden="true"><span style={{ width: `${progress.percent}%` }} /></span>}
            </>
          )}
        </span>
        <span className="cstat">
          {grade !== undefined && <span>Grade <span className="num">{grade === null ? "hidden" : formatPercent(grade)}</span></span>}
        </span>
      </summary>
      <div className="course-body">
        <section aria-label={`${name} open work`}>
          <h3>Open work</h3>
          {upcoming.length ? <ul className="rows">{upcoming.map((item) => <li key={item.id}><TaskRow item={item} hideCourse /></li>)}</ul>
            : <p className="hint">Nothing left to do here.</p>}
        </section>
        {past.length > 0 && (
          <section aria-label={`${name} past due`}>
            <h3>Past due, not marked done</h3>
            <ul className="rows">{past.map((item) => <li key={item.id}><TaskRow item={item} hideCourse /></li>)}</ul>
          </section>
        )}
        <Grades course={name} graded={gradedWork(state.items, name)} mine={mine} scaled={allGrades(state.items, state.myGrades, name)} />
        <Absences course={name} absence={state.absences[name]} />
      </div>
    </details>
  );
}
