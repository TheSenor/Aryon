"use client";

import { ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { CSSProperties, DragEvent } from "react";
import { dateField, formatTime, isSameDay } from "../../lib/dates.ts";
import type { Item } from "../../lib/items.ts";
import { sevenDaysFrom, weekLoad } from "../../lib/planner.ts";
import { planDay, toggleStep } from "../../lib/store.ts";
import { useApp } from "../ui/shell.tsx";
import { taskType } from "../../lib/task-types.ts";
import { Check, courseLabel, dragId, StatusPill, TYPE_ICON, TypeLabel, useStatus } from "../ui/task.tsx";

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

/**
 * One task on the calendar: title, course, type and time. The course colour
 * runs down the left edge; status shows only when there is news (started or late).
 */
function Card({ item, kind, meta, grip }: { item: Item; kind: "due" | "planned" | "event" | "tray"; meta: string; grip?: boolean }) {
  const { complete, reopen, openTask, activeId, courseHue } = useApp();
  const movable = !item.done && kind !== "event";
  const status = useStatus(item);
  const hue = courseHue(item.course);
  const Icon = TYPE_ICON[taskType(item)];
  return (
    <li
      className="wcard" data-kind={kind} data-done={item.done} data-active={activeId === item.id} data-nohue={hue === null}
      style={hue === null ? undefined : ({ "--hue": hue } as CSSProperties)}
      draggable={movable || undefined}
      onDragStart={movable ? (event) => dragId(event, item.id) : undefined}
    >
      <div className="wc-top">
        {grip
          ? <GripVertical size={14} aria-hidden="true" className="wc-grip" />
          : kind === "event"
            ? <Icon size={14} aria-hidden="true" className="wc-grip" />
            : <Check item={item} done={item.done} onToggle={() => (item.done ? reopen(item) : complete(item))} />}
        <button type="button" className="open" onClick={() => openTask(item.id)} aria-haspopup="dialog">
          <span className="ctitle">{item.title}</span>
        </button>
      </div>
      <span className="sub-course" title={courseLabel(item.course)}>{courseLabel(item.course)}</span>
      <div className="wc-foot">
        <TypeLabel item={item} />
        {(status === "in-progress" || status === "late") && <StatusPill item={item} />}
        <time className="wc-time">{meta}</time>
      </div>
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
        <span className={`load${load.heavy ? " heavy" : ""}`}>{load.heavy ? `Heavy day · ${open} due` : open ? `${open} due` : ""}</span>
        <time className="dnum" dateTime={key}>{day.getDate()}</time>
      </h2>
      <ul className="cards">
        {load.due.map((item) => (
          <Card key={item.id} item={item} kind={item.allDay ? "event" : "due"} meta={item.allDay ? "All day" : formatTime(new Date(item.due))} />
        ))}
        {plannedHere.map((item) => (
          <Card key={`p-${item.id}`} item={item} kind="planned" meta={`Due ${new Date(item.due).toLocaleDateString("en-GB", { weekday: "short" })}`} />
        ))}
        {load.steps.map(({ item, step }) => (
          <li key={step.id} className="wcard" data-kind="step" data-done={step.done}>
            <div className="wc-top">
              <Check done={step.done} label={step.title} onToggle={() => toggleStep(item.id, step.id)} />
              <span className="ctitle">{step.title}</span>
            </div>
            <span className="sub-course">Step of {item.title}</span>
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
  const [direction, setDirection] = useState(0);
  const go = (to: number) => { setDirection(Math.sign(to - offset)); setOffset(to); };
  // Weeks run Monday to Sunday, like a paper diary.
  const monday = now.getDate() - ((now.getDay() + 6) % 7);
  const start = new Date(now.getFullYear(), now.getMonth(), monday + offset * 7);
  const days = sevenDaysFrom(start);
  const loads = weekLoad(state.items, state.plans, days);
  const end = days[6];
  const after = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1).getTime();
  // To plan: soon-due work that is not already on this week's calendar.
  const tray = ranked
    .map((entry) => entry.item)
    .filter((item) => {
      const due = new Date(item.due).getTime();
      return !item.allDay && !state.plans[item.id]?.day && due < now.getTime() + 30 * DAY && (due < start.getTime() || due >= after);
    });
  const { over, handlers } = useDrop((id) => planDay(id, null));

  return (
    <div className="page wide">
      <header className="week-head">
        <div>
          <h1>{offset === 0 ? "This week" : offset === 1 ? "Next week" : offset === -1 ? "Last week" : "Week"}</h1>
          <p className="range">{short(start)} – {short(end)}</p>
        </div>
        <div className="week-nav">
          <button type="button" className="btn icon" onClick={() => go(offset - 1)} aria-label="Previous week"><ChevronLeft size={18} /></button>
          <button type="button" className="btn small" onClick={() => go(0)} disabled={offset === 0}>Today</button>
          <button type="button" className="btn icon" onClick={() => go(offset + 1)} aria-label="Next week"><ChevronRight size={18} /></button>
        </div>
      </header>
      <div className="week-layout">
        <motion.div
          key={offset} className="week-cal"
          initial={direction ? { opacity: 0, x: direction * 18 } : false} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="week-days" aria-hidden="true">
            {days.map((day) => <span key={dateField(day)}>{day.toLocaleDateString("en-GB", { weekday: "short" })}</span>)}
          </div>
          <div className="week-grid">
          {days.map((day, i) => <Day key={dateField(day)} day={day} today={now} load={loads[i]} />)}
          </div>
        </motion.div>
        <aside className="tray" aria-labelledby="tray-title">
          <h2 id="tray-title">To plan <span className="num" style={{ color: "var(--faint)" }}>{tray.length}</span></h2>
          <p className="hint">Due later. Drag a task onto the day you’ll work on it; on a phone, open it and pick a day.</p>
          <ul className="tray-box" data-over={over} {...handlers} aria-label="Unplanned tasks">
            {tray.length === 0 && <li className="none" style={{ padding: "0.5rem", fontSize: "0.8125rem", color: "var(--faint)" }}>Nothing else due in the next 30 days.</li>}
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
  return <Card item={item} kind="tray" grip meta={new Date(item.due).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })} />;
}
