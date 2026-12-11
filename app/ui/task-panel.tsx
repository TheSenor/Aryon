"use client";

import { Check as CheckIcon, ExternalLink, FileQuestion, Pencil, Timer, Trash2, Undo2, X } from "lucide-react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { focusMinutesFor } from "../../lib/alerts.ts";
import { dateField, formatDue, locale } from "../../lib/dates.ts";
import { useT } from "./lang.tsx";
import type { Item } from "../../lib/items.ts";
import { scoreItem, sevenDaysFrom, stepProgress } from "../../lib/planner.ts";
import { dueIn } from "../../lib/priorities.ts";
import { addStep, deleteTask, editTask, planDay, removeStep, setNotes, setType, toggleStep } from "../../lib/store.ts";
import { taskType, taskTypes } from "../../lib/task-types.ts";
import type { TaskType } from "../../lib/task-types.ts";
import { useApp, useWide } from "./shell.tsx";
import { Check, CourseTag, PriorityMark, Reasons, StatusPill, toneOf, TypeLabel, courseLabel } from "./task.tsx";

const dayLabel = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale(), { weekday: "short", day: "numeric", month: "short" });
};

const EASE = [0.16, 1, 0.3, 1] as const;

/** Where the workspace sits on a laptop; mirrors `.panel` in globals.css. */
function workspaceBox() {
  const width = Math.min(960, innerWidth - 64);
  const height = Math.min(innerHeight * 0.88, 840);
  const left = (innerWidth - width) / 2;
  const top = (innerHeight - height) / 2;
  return { left, top, right: left + width, bottom: top + height };
}

/** The clip that makes the workspace start as the card it was opened from. */
function clipFrom(origin: DOMRect) {
  const box = workspaceBox();
  const px = (n: number) => `${Math.max(0, Math.round(n))}px`;
  return `inset(${px(origin.top - box.top)} ${px(box.right - origin.right)} ${px(box.bottom - origin.bottom)} ${px(origin.left - box.left)} round 14px)`;
}

/**
 * The task workspace: everything about one task, and every action on it.
 * On a laptop it grows out of the card or row it was opened from, over a
 * blurred page; on a phone it is a sheet that pulls down to close.
 */
export function TaskPanel({ item }: { item: Item }) {
  const { state, now, closeTask, complete, reopen, origin } = useApp();
  const t = useT();
  const heading = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const plan = state.plans[item.id] ?? {};
  const days = sevenDaysFrom(now).map(dateField);
  const scored = scoreItem(item, now.getTime(), plan);
  const progress = stepProgress(plan);
  const minutes = focusMinutesFor(state.sessions, item.id);
  const wide = useWide();
  // Read once on open: the card's place when it was clicked.
  const [from] = useState(() => (wide && !reduce && origin ? clipFrom(origin) : null));

  // Focus moves to the title when the workspace opens and goes back where it came from when it closes.
  const returnTo = useRef<Element | null>(null);
  useLayoutEffect(() => {
    returnTo.current ??= document.activeElement;
  }, []);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    return () => {
      const back = returnTo.current;
      const another = [...document.querySelectorAll(".panel")].some((panel) => panel.contains(document.activeElement) && !panel.contains(heading.current));
      if (!another && back instanceof HTMLElement && document.contains(back)) back.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("[cmdk-dialog]")) closeTask();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeTask]);

  const drag = useDragControls();
  const dueDay = dateField(new Date(item.due));
  const planOptions = [...new Set([...days.filter((d) => d <= dueDay), ...(plan.day ? [plan.day] : [])])].sort();
  const details = item.brief || item.instructions || item.submissionRequirements;
  const tone = toneOf(item, now);

  const enter = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : wide
      ? {
          initial: from ? { clipPath: from, opacity: 0.6 } : { opacity: 0, scale: 0.97, y: 8 },
          animate: { clipPath: "inset(0px 0px 0px 0px round 16px)", opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.98, transition: { duration: 0.14 } },
          transition: { duration: 0.34, ease: EASE },
        }
      : {
          initial: { y: "100%" },
          animate: { y: 0 },
          exit: { y: "100%", transition: { duration: 0.22, ease: [0.4, 0, 1, 1] as const } },
          transition: { type: "spring" as const, stiffness: 420, damping: 40 },
        };

  return (
    <>
      <motion.div className="scrim" onClick={closeTask} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
      <motion.aside
        className="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title"
        {...enter}
        // Phones: pull the sheet down by its handle to close it.
        drag={wide ? false : "y"} dragListener={false} dragControls={drag}
        dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => { if (info.offset.y > 110 || info.velocity.y > 500) closeTask(); }}
      >
        <div className="panel-head" onPointerDown={(event) => { if (!wide) drag.start(event); }}>
          <div className="crumbs">
            <CourseTag course={item.course} />
            <span className="sep" aria-hidden="true">/</span>
            <TypeLabel item={item} />
          </div>
          <button type="button" className="btn ghost icon" onClick={closeTask} aria-label={t.panel.close}><X size={18} /></button>
        </div>

        <motion.div
          className="panel-body"
          initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: reduce ? 0 : 0.08, ease: EASE }}
        >
          <div className="ws-main">
            <div className="panel-title">
              <Check item={item} done={item.done} onToggle={(el) => (item.done ? reopen(item) : complete(item, el))} />
              <div style={{ display: "grid", gap: "0.5rem" }}>
                <h2 id="panel-title" ref={heading} tabIndex={-1}>{item.title}</h2>
                {!item.done && <Reasons reasons={scored.reasons} />}
              </div>
            </div>

            {editing && <EditForm item={item} done={() => setEditing(false)} />}

            {details ? (
              <div className="prose">
                {item.brief && <section><h3>{t.panel.brief}</h3><p>{item.brief}</p></section>}
                {item.instructions && <section><h3>{t.panel.instructions}</h3><p>{item.instructions}</p></section>}
                {item.submissionRequirements && <section><h3>{t.panel.requirements}</h3><p>{item.submissionRequirements}</p></section>}
              </div>
            ) : item.source === "canvas" && (
              <div className="no-brief">
                <FileQuestion size={18} aria-hidden="true" />
                <div><strong>{t.panel.noBriefTitle}</strong><p>{t.panel.noBriefBody}</p></div>
              </div>
            )}

            <Notes itemId={item.id} initial={plan.notes ?? ""} />

            <section className="panel-section" aria-labelledby="steps-title">
              <h3 id="steps-title" style={{ display: "flex", justifyContent: "space-between" }}>
                {t.panel.steps} {progress && <span className="num">{progress.done}/{progress.total}</span>}
              </h3>
              <ul className="steps">
                {(plan.steps ?? []).map((step) => (
                  <li key={step.id} className="step" data-done={step.done}>
                    <Check done={step.done} label={step.title} onToggle={() => toggleStep(item.id, step.id)} />
                    <span className="stitle">{step.title}</span>
                    <span className="sday">{step.day ? dayLabel(step.day) : ""}</span>
                    <button type="button" className="btn ghost icon small" aria-label={t.panel.removeStep(step.title)} onClick={() => removeStep(item.id, step.id)}><X size={14} /></button>
                  </li>
                ))}
              </ul>
              <StepForm itemId={item.id} days={planOptions} today={days[0]} />
            </section>
          </div>

          <div className="ws-side">
            <div className="ws-actions">
              {!item.done && (
                <Link className="btn primary" href={`/focus?item=${encodeURIComponent(item.id)}`} onClick={closeTask}>
                  <Timer size={16} aria-hidden="true" />{t.panel.startFocus}
                </Link>
              )}
              <button
                type="button" className={`btn${item.done ? "" : " done-btn"}`}
                onClick={(event) => (item.done ? reopen(item) : complete(item, event.currentTarget))}
              >
                {item.done ? <><Undo2 size={16} aria-hidden="true" />{t.panel.markNotDone}</> : <><CheckIcon size={16} aria-hidden="true" />{t.panel.markDone}</>}
              </button>
            </div>

            <dl className="facts">
              <dt>{t.panel.status}</dt><dd><StatusPill item={item} /></dd>
              {!item.done && <><dt>{t.panel.priority}</dt><dd><PriorityMark item={item} /></dd></>}
              <dt>{t.panel.due}</dt>
              <dd className="due-fact" data-tone={tone}>
                <time dateTime={item.due}>{formatDue(item)}</time>
                {!item.done && !item.allDay && <span className="when">{dueIn(item, now)}</span>}
              </dd>
              <dt>{t.panel.course}</dt><dd><CourseTag course={item.course} /></dd>
              <dt><label htmlFor="task-type">{t.panel.type}</label></dt>
              <dd>
                <select id="task-type" className="input" value={taskType(item)} onChange={(e) => setType(item.id, e.currentTarget.value as TaskType)}>
                  {taskTypes().map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
              </dd>
              <dt><label htmlFor="plan-day">{t.panel.workOn}</label></dt>
              <dd>
                <select id="plan-day" className="input" value={plan.day ?? ""} onChange={(e) => planDay(item.id, e.currentTarget.value || null)} disabled={item.done}>
                  <option value="">{t.panel.notPlanned}</option>
                  {planOptions.map((key) => <option key={key} value={key}>{key === days[0] ? t.panel.today : dayLabel(key)}</option>)}
                </select>
              </dd>
              {minutes > 0 && <><dt>{t.panel.focusTime}</dt><dd className="num">{minutes} {t.panel.min}</dd></>}
              <dt>{t.panel.source}</dt><dd>{item.source === "manual" ? t.panel.addedByYou : t.panel.canvas}</dd>
            </dl>

            {item.url && (
              <a className="btn canvas-link" href={item.url} target="_blank" rel="noreferrer">
                <ExternalLink size={15} aria-hidden="true" />{t.panel.openInCanvas}
              </a>
            )}

            {item.source === "manual" && (
              <div className="panel-foot">
                {!editing && <button type="button" className="btn small" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden="true" />{t.panel.edit}</button>}
                {confirmDelete ? (
                  <>
                    <button type="button" className="btn small danger confirm" onClick={() => { deleteTask(item.id); closeTask(); }}>{t.panel.deleteForGood}</button>
                    <button type="button" className="btn small ghost" onClick={() => setConfirmDelete(false)}>{t.panel.keepIt}</button>
                  </>
                ) : (
                  <button type="button" className="btn small ghost danger" onClick={() => setConfirmDelete(true)}><Trash2 size={14} aria-hidden="true" />{t.panel.delete}</button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.aside>
    </>
  );
}

/** The student's own notes on the task, saved as they type (after a short pause) and on leaving the field. */
function Notes({ itemId, initial }: { itemId: string; initial: string }) {
  const t = useT();
  const [text, setText] = useState(initial);
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(text);
  latest.current = text;
  useEffect(() => () => {
    clearTimeout(timer.current);
    if (latest.current !== initial) setNotes(itemId, latest.current);
  }, [itemId, initial]);
  const save = (value: string) => {
    setNotes(itemId, value);
    setSaved(true);
  };
  return (
    <section className="panel-section notes">
      <h3><label htmlFor={`notes-${itemId}`}>{t.panel.notes}</label></h3>
      <textarea
        id={`notes-${itemId}`} className="input" rows={4} value={text} placeholder={t.panel.notesPlaceholder}
        onChange={(event) => {
          const value = event.currentTarget.value;
          setText(value);
          setSaved(false);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => save(value), 600);
        }}
        onBlur={() => { clearTimeout(timer.current); if (text !== (initial ?? "")) save(text); }}
      />
      <p className="hint notes-state" aria-live="polite">{saved ? t.panel.notesSaved : " "}</p>
    </section>
  );
}

function StepForm({ itemId, days, today }: { itemId: string; days: string[]; today: string }) {
  const t = useT();
  const [title, setTitle] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = title.trim();
    if (!text) return;
    const day = String(new FormData(event.currentTarget).get("day") || "");
    addStep(itemId, text, day || undefined);
    setTitle("");
  }
  return (
    <form className="add-step" onSubmit={submit}>
      <label className="visually-hidden" htmlFor={`step-${itemId}`}>{t.panel.newStep}</label>
      <input id={`step-${itemId}`} className="input" value={title} onChange={(e) => setTitle(e.currentTarget.value)} placeholder={t.panel.stepPlaceholder} autoComplete="off" />
      <label className="visually-hidden" htmlFor={`step-day-${itemId}`}>{t.panel.dayForStep}</label>
      <select id={`step-day-${itemId}`} name="day" className="input" style={{ width: "auto" }}>
        <option value="">{t.panel.anyDay}</option>
        {days.map((key) => <option key={key} value={key}>{key === today ? t.panel.today : dayLabel(key)}</option>)}
      </select>
      <button className="btn" disabled={!title.trim()}>{t.panel.add}</button>
    </form>
  );
}

/** US-27: change a task you added. Course is picked from your courses, so a typo can't create a new one. */
function EditForm({ item, done }: { item: Item; done: () => void }) {
  const { state } = useApp();
  const t = useT();
  const [error, setError] = useState<"title" | "date" | null>(null);
  const courses = [...new Set(state.items.map((i) => i.course))].filter((c) => c !== "Other").sort();
  const due = new Date(item.due);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    const date = String(data.get("date"));
    const time = String(data.get("time")) || "23:59";
    if (!title || !date) {
      setError(!title ? "title" : "date");
      (event.currentTarget.elements.namedItem(!title ? "title" : "date") as HTMLElement).focus();
      return;
    }
    editTask(item.id, { title, course: String(data.get("course")) || "Other", due: `${date}T${time}` });
    done();
  }
  return (
    <form className="inline-form" onSubmit={submit} noValidate>
      <label className="field">{t.panel.title}<input name="title" defaultValue={item.title} aria-invalid={error === "title"} aria-describedby={error ? "edit-error" : undefined} /></label>
      <label className="field">{t.panel.course}
        <select name="course" defaultValue={item.course === "Other" ? "" : item.course}>
          <option value="">{courseLabel("Other")}</option>
          {courses.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <div className="field-row">
        <label className="field">{t.panel.date}<input name="date" type="date" defaultValue={dateField(due)} /></label>
        <label className="field">{t.panel.time}<input name="time" type="time" defaultValue={due.toTimeString().slice(0, 5)} /></label>
      </div>
      {error && <p id="edit-error" className="error" role="alert">{error === "title" ? t.panel.needTitle : t.panel.needDate}</p>}
      <div className="actions">
        <button className="btn primary">{t.panel.save}</button>
        <button type="button" className="btn ghost" onClick={done}>{t.panel.cancel}</button>
      </div>
    </form>
  );
}
