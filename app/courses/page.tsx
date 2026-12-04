"use client";

import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import { ItemRow } from "../ui/item-row.tsx";
import { useApp } from "../ui/shell.tsx";

export default function Courses() {
  const { items } = useApp();
  const names = [...new Set(items.map((item) => item.course))].sort((a, b) => a.localeCompare(b));
  return (
    <>
      <h1>Courses</h1>
      {names.length === 0 && <p className="empty">No unfinished work in any course.</p>}
      {names.map((name) => <Course key={name} name={name} items={items.filter((item) => item.course === name)} />)}
    </>
  );
}

function Course({ name, items }: { name: string; items: Item[] }) {
  const { now } = useApp();
  const past = items.filter((item) => dueTime(item) < now.getTime());
  const upcoming = items.slice(past.length);
  return (
    <details className="group" name="course">
      <summary><h2>{name}</h2><span>{upcoming.length} due</span></summary>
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
