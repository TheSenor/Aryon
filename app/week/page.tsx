"use client";

import { useEffect, useRef, useState } from "react";
import { dateField, formatDue, isSameDay, month, nextSevenDays, weekday } from "../../lib/dates.ts";
import type { Item } from "../../lib/items.ts";
import { CourseBadge } from "../ui/course-badge.tsx";
import { CanvasLink, DoneButton, Due } from "../ui/item-row.tsx";
import { useApp } from "../ui/shell.tsx";

function TaskPreview({ item, close, id }: { item: Item; close: () => void; id: string }) {
  const absent = item.source === "manual" ? "Not added to this task." : "Not provided by Canvas.";
  return (
    <section className="task-preview" id={id} aria-label={`Preview of ${item.title}`}>
      <header><h4>{item.title}</h4><button type="button" onClick={close} aria-label="Close preview">×</button></header>
      <dl>
        <dt>Course</dt><dd><CourseBadge course={item.course} /></dd>
        <dt>Brief</dt><dd>{item.brief || absent}</dd>
        <dt>Instructions</dt><dd>{item.instructions || (item.brief ? "See the assignment brief." : absent)}</dd>
        <dt>Submission requirements</dt><dd>{item.submissionRequirements || absent}</dd>
        <dt>Deadline</dt><dd><time dateTime={item.due}>{formatDue(item)}</time></dd>
        <dt>Status</dt><dd>{item.done ? "Completed" : "To do"}</dd>
        <dt>Source</dt><dd>{item.source === "manual" ? "Added by hand" : "Canvas"}</dd>
      </dl>
      <CanvasLink item={item} />
    </section>
  );
}

type Preview = { id: string; pinned: boolean };

export default function Week() {
  const { allItems, now } = useApp();
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<Preview | null>(null);
  const activeCard = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const days = nextSevenDays(now);
  const dateCaption = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  useEffect(() => {
    if (!preview) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !activeCard.current?.contains(event.target)) setPreview(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (activeCard.current?.contains(document.activeElement)) trigger.current?.focus();
      setPreview(null);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [preview]);

  return (
    <>
      <h1>Week</h1>
      <nav className="day-picker" aria-label="Choose a day">
        {days.map((day, index) => (
          <button type="button" key={dateField(day)} aria-pressed={selected === index} aria-label={dateCaption(day)}
            onClick={() => { setSelected(index); setPreview(null); }}>
            <span>{weekday(day)}</span><strong>{day.getDate()}</strong>
          </button>
        ))}
      </nav>
      <div className="week-board">
        {days.map((day, index) => {
          const key = dateField(day);
          const items = allItems.filter(item => isSameDay(new Date(item.due), day));
          const remaining = items.filter(item => !item.done).length;
          return (
            <section key={key} className="day-column" data-selected={selected === index} aria-labelledby={`day-${key}`}>
              <h2 id={`day-${key}`}><span>{index === 0 ? "Today" : weekday(day)}</span><time dateTime={key}>{day.getDate()} {month(day)}</time></h2>
              <p className="day-count">{items.length ? `${remaining} to do` : "Nothing due"}</p>
              <ul>
                {items.map((item, position) => {
                  const active = preview?.id === item.id;
                  const panelId = `preview-${key}-${position}`;
                  return (
                    <li key={item.id} className="week-card" ref={active ? activeCard : undefined} data-completed={item.done}
                      onPointerEnter={event => {
                        if (event.pointerType === "mouse") setPreview(current => current?.pinned ? current : { id: item.id, pinned: false });
                      }}
                      onPointerLeave={() => setPreview(current => current?.id === item.id && !current.pinned ? null : current)}
                      onBlur={event => {
                        if (!event.currentTarget.contains(event.relatedTarget)) setPreview(current => current?.id === item.id ? null : current);
                      }}>
                      <button className="card-trigger" type="button" aria-expanded={active} aria-controls={active ? panelId : undefined}
                        ref={active ? trigger : undefined}
                        onClick={() => setPreview(current => current?.id === item.id && current.pinned ? null : { id: item.id, pinned: true })}>
                        <span className="card-title">{item.title}</span>
                        <CourseBadge course={item.course} />
                        <Due item={item} />
                        <span className="card-status">{item.done ? "✓ Completed" : "To do"}</span>
                      </button>
                      {!item.done && <div className="card-action"><DoneButton item={item} /></div>}
                      {active && <TaskPreview id={panelId} item={item} close={() => { trigger.current?.focus(); setPreview(null); }} />}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
