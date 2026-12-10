"use client";

import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import { courseProgress } from "../../lib/progress.ts";
import type { CourseProgress } from "../../lib/progress.ts";
import { CourseBadge } from "../ui/course-badge.tsx";
import { ProgressCard } from "../ui/course-progress.tsx";
import { ItemRow } from "../ui/item-row.tsx";
import { useApp } from "../ui/shell.tsx";

export default function Courses() {
  const { items, allItems } = useApp();
  const progress = new Map(courseProgress(allItems).map((p) => [p.course, p]));
  const names = [...new Set(allItems.map((item) => item.course))].sort((a, b) => a.localeCompare(b));
  return (
    <>
      <h1>Courses</h1>
      {names.length === 0 && <p className="empty">No unfinished work in any course.</p>}
      {names.map((name) => (
        <Course key={name} name={name} items={items.filter((item) => item.course === name)} progress={progress.get(name)} />
      ))}
    </>
  );
}

function Course({ name, items, progress }: { name: string; items: Item[]; progress?: CourseProgress }) {
  const { now } = useApp();
  const past = items.filter((item) => dueTime(item) < now.getTime());
  const upcoming = items.slice(past.length);
  return (
    <details className="group" name="course">
      <summary><h2><CourseBadge course={name} /></h2><span>{upcoming.length} due</span></summary>
      {progress && <ProgressCard progress={progress} />}
      {!items.length && <p className="empty">All work is complete.</p>}
      <ul>{upcoming.map((item) => <ItemRow key={item.id} item={item} hideCourse />)}</ul>
      {past.length > 0 && (
        <>
          <h3>Past due, not marked done</h3>
          <ul>{past.map((item) => <ItemRow key={item.id} item={item} hideCourse />)}</ul>
        </>
      )}
    </details>
  );
}
