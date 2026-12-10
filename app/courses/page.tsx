"use client";

import type { Absence } from "../../lib/absences.ts";
import { allGrades, courseGrade, gradedWork } from "../../lib/grades.ts";
import type { MyGrade, ScaledGrade } from "../../lib/grades.ts";
import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import { courseProgress } from "../../lib/progress.ts";
import type { CourseProgress } from "../../lib/progress.ts";
import { useStore } from "../../lib/store.ts";
import { Absences } from "../ui/absences.tsx";
import { CourseBadge } from "../ui/course-badge.tsx";
import { CourseOverview } from "../ui/course-progress.tsx";
import { ItemRow } from "../ui/item-row.tsx";
import { Grades } from "../ui/my-grades.tsx";
import { useApp } from "../ui/shell.tsx";

export default function Courses() {
  const { items } = useApp();
  // Progress and grades count done work too, so they read every item, not only the unfinished ones.
  const state = useStore();
  const all = state?.items ?? [];
  const grades = state?.grades ?? [];
  const myGrades = state?.myGrades ?? [];
  const absences = state?.absences ?? {};
  const progress = new Map(courseProgress(all).map((p) => [p.course, p]));
  // Every course the student has, even with nothing left to do, so absences and grades stay reachable.
  const names = [...new Set([...all.map((item) => item.course), ...grades.map((grade) => grade.course)])]
    .sort((a, b) => a.localeCompare(b));
  return (
    <>
      <h1>Courses</h1>
      {names.length === 0 && <p className="empty">No courses yet.</p>}
      {names.map((name) => (
        <Course
          key={name} name={name} items={items.filter((item) => item.course === name)} progress={progress.get(name)}
          grade={courseGrade(grades, name)} graded={gradedWork(all, name)}
          mine={myGrades.filter((grade) => grade.course === name)} scaled={allGrades(all, myGrades, name)}
          absence={absences[name]}
        />
      ))}
    </>
  );
}

type CourseProps = {
  name: string; items: Item[]; progress?: CourseProgress; grade?: number | null;
  graded: Item[]; mine: MyGrade[]; scaled: ScaledGrade[]; absence?: Absence;
};

function Course({ name, items, progress, grade, graded, mine, scaled, absence }: CourseProps) {
  const { now } = useApp();
  const past = items.filter((item) => dueTime(item) < now.getTime());
  const upcoming = items.slice(past.length);
  return (
    <details className="group" name="course">
      <summary>
        <h2><CourseBadge course={name} /></h2>
        <span>{upcoming.length} due</span>
      </summary>
      <CourseOverview course={name} progress={progress} grade={grade} />
      {!items.length && <p className="empty">All work is complete.</p>}
      {upcoming.length > 0 && <ul className="tasks">{upcoming.map((item) => <ItemRow key={item.id} item={item} hideCourse />)}</ul>}
      {past.length > 0 && (
        <section className="section-block">
          <div className="section-head"><h3>Past due, not marked done</h3></div>
          <ul>{past.map((item) => <ItemRow key={item.id} item={item} hideCourse />)}</ul>
        </section>
      )}
      <Grades course={name} graded={graded} mine={mine} scaled={scaled} />
      <Absences course={name} absence={absence} />
    </details>
  );
}
