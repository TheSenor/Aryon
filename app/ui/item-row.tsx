"use client";

import { formatDue } from "../../lib/dates.ts";
import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import { CourseBadge } from "./course-badge.tsx";
import { useApp } from "./shell.tsx";

/** Use the urgency accent only for the first unfinished priority. */
export function Due({ item }: { item: Item }) {
  const { now, urgentId } = useApp();
  const left = dueTime(item) - now.getTime();
  return (
    <span className="due" data-urgent={item.id === urgentId}>
      {!item.done && left < 0 && "Past due: "}{formatDue(item)}
    </span>
  );
}

export function DoneButton({ item }: { item: Item }) {
  const { finish } = useApp();
  return <button className="done" onClick={() => finish(item)} aria-label={`Done: ${item.title}`}>Done</button>;
}

export function CanvasLink({ item }: { item: Item }) {
  return item.url && <a href={item.url} target="_blank" rel="noreferrer">Open in Canvas</a>;
}

export function ItemRow({ item, hideCourse }: { item: Item; hideCourse?: boolean }) {
  return (
    <li className="row">
      <div>
        <p className="name">{item.title}</p>
        {!hideCourse && <CourseBadge course={item.course} />}
        <Due item={item} />
        <CanvasLink item={item} />
      </div>
      <DoneButton item={item} />
    </li>
  );
}
