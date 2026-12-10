"use client";

import { ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import { useState } from "react";
import type { DragEvent } from "react";
import { dateField, formatTime, isSameDay } from "../../lib/dates.ts";
import type { Item } from "../../lib/items.ts";
import { sevenDaysFrom, weekLoad } from "../../lib/planner.ts";
import { planDay, toggleStep } from "../../lib/store.ts";
import { useApp } from "../ui/shell.tsx";
import { Check, CourseTag, dragId } from "../ui/task.tsx";

const DAY = 24 * 3_600_000;
const short = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** Accepts a dragged task; the drop plans it for that day (or clears the plan, in the tray). */
function useDrop(onDrop: (id: string) => void) {
  const [over, setOver] = useState(false);
  return {
    over,
    handlers: {
      onDragOver: (event: DragEvent) => {
        if (!event.dataTransfer.types.includes("text/aryon-item")) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setOver(true);
      },
      onDragLeave: (event: DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setOver(false);
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        setOver(false);
        const id = event.dataTransfer.getData("text/aryon-item");
        if (id) onDrop(id);
      },
    },
  };
}

function Chip({ item, kind, meta }: { item: Item; kind: "due" | "planned" | "event"; meta: string }) {
  const { complete, reopen, openTask, activeId } = useApp();
  const movable = !item.done && kind !== "event";
  return (
    <li
      className="chip" data-kind={kind} data-done={item.done}
      draggable={movable || undefined}
      onDragStart={movable ? (event) => dragId(event, item.id) : undefined}
      style={activeId === item.id ? { background: "var(--accent-wash)" } : undefined}
    >
      {kind === "event"
        ? <span aria-hidden="true" style={{ width: "1.125rem" }} />
        : <Check item={item} done={item.done} onToggle={() => (item.done ? reopen(item) : complete(item))} />}
      <button type="button" className="open" onClick={() => openTask(item.id)}>
        <span className="ctitle">{item.title}</span>
        <span className="cmeta"><CourseTag course={item.course} short /><time>{meta}</time></span>
      </button>
    </li>
  );
}

function Day({ day, today, load }: { day: Date; today: Date; load: ReturnType<typeof weekLoad>[number] }) {
  const { state } = useApp();
  const key = dateField(day);
  const { over, handlers } = useDrop((id) => planDay(id, key));
  const isToday = isSameDay(day, today);
  const past = day.getTime() < new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const plannedHere = load.planned.filter((item) => !isSameDay(new Date(item.due), day));
  const open = load.due.filter((item) => !item.done).length;
  const empty = !load.due.length && !plannedHere.length && !load.steps.length;
  return (
    <section className="day" data-today={isToday} data-past={past} data-over={over} aria-labelledby={`d-${key}`} {...handlers}>
      <h2 className="day-head" id={`d-${key}`}>
        <span className="dname">{isToday ? "Today" : day.toLocaleDateString("en-GB", { weekday: "long" })}</span>
        <time className="dnum" dateTime={key}>{day.getDate()}</time>
        <span className={`load${load.heavy ? " heavy" : ""}`}>{load.heavy ? `Heavy day · ${open} due` : open ? `${open} due` : ""}</span>
      </h2>
      <ul style={{ display: "grid", gap: "2px" }}>
        {load.due.map((item) => (
          <Chip key={item.id} item={item} kind={item.allDay ? "event" : "due"} meta={item.allDay ? "All day" : formatTime(new Date(item.due))} />
        ))}
        {plannedHere.map((item) => (
          <Chip key={`p-${item.id}`} item={item} kind="planned" meta={`Due ${new Date(item.due).toLocaleDateString("en-GB", { weekday: "short" })}`} />
        ))}
        {load.steps.map(({ item, step }) => (
          <li key={step.id} className="chip" data-kind="step" data-done={step.done}>
            <Check done={step.done} label={step.title} onToggle={() => toggleStep(item.id, step.id)} />
            <span style={{ display: "grid", gap: "0.1rem", minWidth: 0 }}>
              <span className="ctitle">{step.title}</span>
              <span className="cmeta"><CourseTag course={item.course} short />{item.title}</span>
            </span>
          </li>
        ))}
      </ul>
      {empty && <p className="none">{state.items.length ? "Free" : ""}</p>}
    </section>
  );
}

/** Week: seven days, drag work onto the day you'll do it. Heavy days are flagged. */
export default function Week() {
  const { state, now, ranked } = useApp();
  const [offset, setOffset] = useState(0);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset * 7);
  const days = sevenDaysFrom(start);
  const loads = weekLoad(state.items, state.plans, days);
  const end = days[6];
  const tray = ranked
    .map((entry) => entry.item)
    .filter((item) => !item.allDay && !state.plans[item.id]?.day && new Date(item.due).getTime() < now.getTime() + 30 * DAY);
  const { over, handlers } = useDrop((id) => planDay(id, null));

  return (
    <div className="page wide">
      <header className="week-head">
        <div>
          <h1>{offset === 0 ? "This week" : offset === 1 ? "Next week" : offset === -1 ? "Last week" : "Week"}</h1>
          <p className="range">{short(start)} – {short(end)}</p>
        </div>
        <div className="week-nav">
          <button type="button" className="btn icon" onClick={() => setOffset((o) => o - 1)} aria-label="Previous week"><ChevronLeft size={18} /></button>
          <button type="button" className="btn small" onClick={() => setOffset(0)} disabled={offset === 0}>Today</button>
          <button type="button" className="btn icon" onClick={() => setOffset((o) => o + 1)} aria-label="Next week"><ChevronRight size={18} /></button>
        </div>
      </header>
      <div className="week-layout">
        <div className="week-grid">
          {days.map((day, i) => <Day key={dateField(day)} day={day} today={now} load={loads[i]} />)}
        </div>
        <aside className="tray" aria-labelledby="tray-title">
          <h2 id="tray-title">To plan <span className="num" style={{ color: "var(--faint)" }}>{tray.length}</span></h2>
          <p className="hint">Drag a task onto the day you’ll work on it. On a phone, open it and pick a day.</p>
          <ul className="tray-box" data-over={over} {...handlers} aria-label="Unplanned tasks">
            {tray.length === 0 && <li className="none" style={{ padding: "0.5rem", fontSize: "0.8125rem", color: "var(--faint)" }}>Everything due soon has a day.</li>}
            {tray.slice(0, 12).map((item) => (
              <TrayItem key={item.id} item={item} />
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

function TrayItem({ item }: { item: Item }) {
  const { openTask } = useApp();
  return (
    <li className="chip" draggable onDragStart={(event) => dragId(event, item.id)}>
      <GripVertical size={14} aria-hidden="true" style={{ color: "var(--faint)", marginTop: "0.1rem" }} />
      <button type="button" className="open" onClick={() => openTask(item.id)}>
        <span className="ctitle">{item.title}</span>
        <span className="cmeta"><CourseTag course={item.course} short /><time>{new Date(item.due).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })}</time></span>
      </button>
    </li>
  );
}
