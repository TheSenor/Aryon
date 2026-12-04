"use client";

import { formatDue, HOUR } from "../../lib/dates.ts";
import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import { useApp } from "./shell.tsx";

/** The exact due time, in the urgent colour during the last 24 hours. */
export function Due({ item }: { item: Item }) {
  const left = dueTime(item) - useApp().now.getTime();
  return (
    <span className="due" data-urgent={left >= 0 && left < 24 * HOUR}>
      {left < 0 && "Past due: "}{formatDue(item)}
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
        {!hideCourse && <p className="course">{item.course}</p>}
        <Due item={item} />
        <CanvasLink item={item} />
      </div>
      <DoneButton item={item} />
    </li>
  );
}
