"use client";

import { formatDue } from "../../lib/dates.ts";
import { courseGrade, formatScore, gradedWork } from "../../lib/grades.ts";
import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import { courseProgress } from "../../lib/progress.ts";
import type { CourseProgress } from "../../lib/progress.ts";
import { useStore } from "../../lib/store.ts";
import { CourseGradeLine, ProgressCard } from "../ui/course-progress.tsx";
import { ItemRow } from "../ui/item-row.tsx";
import { useApp } from "../ui/shell.tsx";

export default function Courses() {
  const { items } = useApp();
  // Progress and grades count done work too, so they read every item, not only the unfinished ones.
  const state = useStore();
  const all = state?.items ?? [];
  const grades = state?.grades ?? [];
  const progress = new Map(courseProgress(all).map((p) => [p.course, p]));
  const names = [...new Set([...items.map((item) => item.course), ...grades.map((grade) => grade.course)])]
    .sort((a, b) => a.localeCompare(b));
  return (
    <>
      <h1>Courses</h1>
      {names.length === 0 && <p className="empty">No unfinished work in any course.</p>}
      {names.map((name) => (
        <Course
          key={name} name={name} items={items.filter((item) => item.course === name)} progress={progress.get(name)}
          grade={courseGrade(grades, name)} graded={gradedWork(all, name)}
        />
      ))}
    </>
  );
}

type CourseProps = { name: string; items: Item[]; progress?: CourseProgress; grade?: number | null; graded: Item[] };

function Course({ name, items, progress, grade, graded }: CourseProps) {
  const { now } = useApp();
  const past = items.filter((item) => dueTime(item) < now.getTime());
  const upcoming = items.slice(past.length);
  return (
    <details className="group" name="course">
      <summary>
        <h2>{name}</h2>
        <span>{upcoming.length} due</span>
      </summary>
      {progress ? <ProgressCard progress={progress} grade={grade} /> : <CourseGradeLine grade={grade} />}
      <ul>{upcoming.map((item) => <ItemRow key={item.id} item={item} hideCourse />)}</ul>
      {past.length > 0 && (
        <>
          <h3>Past due, not marked done</h3>
          <ul>{past.map((item) => <ItemRow key={item.id} item={item} hideCourse />)}</ul>
        </>
      )}
      {graded.length > 0 && (
        <>
          <h3>Grades</h3>
          <ul>
            {graded.map((item) => (
              <li key={item.id} className="row graded">
                <div>
                  <p className="name">{item.title}</p>
                  <span className="due">{formatDue(item)}</span>
                </div>
                <p className="score">{formatScore(item.grade!)}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
