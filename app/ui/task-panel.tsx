"use client";

import { ExternalLink, Pencil, Timer, Trash2, X } from "lucide-react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { focusMinutesFor } from "../../lib/alerts.ts";
import { dateField, formatDue } from "../../lib/dates.ts";
import type { Item } from "../../lib/items.ts";
import { scoreItem, sevenDaysFrom, stepProgress } from "../../lib/planner.ts";
import { addStep, deleteTask, editTask, planDay, removeStep, setType, toggleStep } from "../../lib/store.ts";
import { TASK_TYPES, taskType } from "../../lib/task-types.ts";
import type { TaskType } from "../../lib/task-types.ts";
import { useApp, useWide } from "./shell.tsx";
import { Check, CourseTag, Marks, Reasons, StatusPill, courseLabel } from "./task.tsx";

const dayLabel = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
};

/**
 * The contextual panel: everything about one task, and every action on it.
 * A side panel on a laptop (the list stays usable), a sheet on a phone.
 */
export function TaskPanel({ item }: { item: Item }) {
  const { state, now, closeTask, complete, reopen } = useApp();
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

  // Focus moves to the title when the panel opens and goes back where it came from when it closes.
  // Kept in a ref and written once, so a re-run of the effect can't overwrite it.
  const returnTo = useRef<Element | null>(null);
  useEffect(() => {
    returnTo.current ??= document.activeElement;
    heading.current?.focus();
    return () => {
      // Unless another task's panel has already taken over.
      const from = returnTo.current;
      const another = [...document.querySelectorAll(".panel")].some((panel) => panel.contains(document.activeElement) && !panel.contains(heading.current));
      if (!another && from instanceof HTMLElement && document.contains(from)) from.focus();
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

  return (
    <>
      <motion.div className="scrim mobile-only" onClick={closeTask} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside
        className="panel" role="dialog" aria-modal={!wide} aria-labelledby="panel-title"
        initial={reduce ? { opacity: 0 } : wide ? { x: 24, opacity: 0 } : { y: "100%" }}
        animate={{ x: 0, y: 0, opacity: 1 }}
        exit={reduce ? { opacity: 0 } : wide ? { x: 24, opacity: 0, transition: { duration: 0.16 } } : { y: "100%", transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
        transition={wide || reduce ? { duration: 0.22, ease: [0.16, 1, 0.3, 1] } : { type: "spring", stiffness: 420, damping: 40 }}
        // Phones: pull the sheet down by its handle to close it.
        drag={wide ? false : "y"} dragListener={false} dragControls={drag}
        dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.7 }}
        onDragEnd={(_, info) => { if (info.offset.y > 110 || info.velocity.y > 500) closeTask(); }}
      >
        <div className="panel-head" onPointerDown={(event) => { if (!wide) drag.start(event); }}>
          {item.url && (
            <a className="btn ghost small" href={item.url} target="_blank" rel="noreferrer">
              <ExternalLink size={14} aria-hidden="true" />Open in Canvas
            </a>
          )}
          <button type="button" className="btn ghost icon" onClick={closeTask} aria-label="Close details"><X size={18} /></button>
        </div>
        <div className="panel-body">
          <div className="panel-title">
            <Check item={item} done={item.done} onToggle={() => (item.done ? reopen(item) : complete(item))} />
            <div style={{ display: "grid", gap: "0.5rem" }}>
              <h2 id="panel-title" ref={heading} tabIndex={-1}>{item.title}</h2>
              {!item.done && <Reasons reasons={scored.reasons} />}
            </div>
          </div>

          {editing ? (
            <EditForm item={item} done={() => setEditing(false)} />
          ) : (
            <dl className="facts">
              <dt>Source</dt><dd>{item.source === "manual" ? "Added by you" : "Canvas"}</dd>
              <dt>Course</dt><dd><CourseTag course={item.course} /></dd>
              <dt><label htmlFor="task-type">Type</label></dt>
              <dd>
                <select id="task-type" className="input" value={taskType(item)} onChange={(e) => setType(item.id, e.currentTarget.value as TaskType)}>
                  {TASK_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
              </dd>
              <dt>Status</dt><dd><StatusPill item={item} /></dd>
              <dt>Due</dt><dd><time dateTime={item.due}>{formatDue(item)}</time></dd>
              <dt><label htmlFor="plan-day">Work on it</label></dt>
              <dd>
                <select id="plan-day" className="input" value={plan.day ?? ""} onChange={(e) => planDay(item.id, e.currentTarget.value || null)} disabled={item.done}>
                  <option value="">Not planned</option>
                  {planOptions.map((key) => <option key={key} value={key}>{key === days[0] ? "Today" : dayLabel(key)}</option>)}
                </select>
              </dd>
              {minutes > 0 && <><dt>Focus time</dt><dd className="num">{minutes} min</dd></>}
              <dt>Marks</dt><dd style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}><Marks item={item} hideType />{item.source === "canvas" && !item.brief && !item.instructions && <span className="tag">Canvas sent no details</span>}</dd>
            </dl>
          )}

          {(item.brief || item.instructions || item.submissionRequirements) && (
            <div className="prose">
              {item.brief && <section><h3>Brief</h3><p>{item.brief}</p></section>}
              {item.instructions && <section><h3>Instructions</h3><p>{item.instructions}</p></section>}
              {item.submissionRequirements && <section><h3>Submission requirements</h3><p>{item.submissionRequirements}</p></section>}
            </div>
          )}

          <section className="panel-section" aria-labelledby="steps-title">
            <h3 id="steps-title" style={{ display: "flex", justifyContent: "space-between" }}>
              Steps {progress && <span className="num">{progress.done}/{progress.total}</span>}
            </h3>
            <ul className="steps">
              {(plan.steps ?? []).map((step) => (
                <li key={step.id} className="step" data-done={step.done}>
                  <Check done={step.done} label={step.title} onToggle={() => toggleStep(item.id, step.id)} />
                  <span className="stitle">{step.title}</span>
                  <span className="sday">{step.day ? dayLabel(step.day) : ""}</span>
                  <button type="button" className="btn ghost icon small" aria-label={`Remove step “${step.title}”`} onClick={() => removeStep(item.id, step.id)}><X size={14} /></button>
                </li>
              ))}
            </ul>
            <StepForm itemId={item.id} days={planOptions} today={days[0]} />
          </section>

          <div className="panel-actions">
            {!item.done && (
              <Link className="btn primary" href={`/focus?item=${encodeURIComponent(item.id)}`} onClick={closeTask}>
                <Timer size={16} aria-hidden="true" />Start focus
              </Link>
            )}
            <button type="button" className="btn" onClick={() => (item.done ? reopen(item) : complete(item))}>
              {item.done ? "Mark not done" : "Mark done"}
            </button>
          </div>

          {item.source === "manual" && (
            <div className="panel-foot">
              {!editing && <button type="button" className="btn small" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden="true" />Edit</button>}
              {confirmDelete ? (
                <>
                  <button type="button" className="btn small danger confirm" onClick={() => { deleteTask(item.id); closeTask(); }}>Delete for good</button>
                  <button type="button" className="btn small ghost" onClick={() => setConfirmDelete(false)}>Keep it</button>
                </>
              ) : (
                <button type="button" className="btn small ghost danger" onClick={() => setConfirmDelete(true)}><Trash2 size={14} aria-hidden="true" />Delete</button>
              )}
            </div>
          )}
        </div>
      </motion.aside>
    </>
  );
}

function StepForm({ itemId, days, today }: { itemId: string; days: string[]; today: string }) {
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
      <label className="visually-hidden" htmlFor={`step-${itemId}`}>New step</label>
      <input id={`step-${itemId}`} className="input" value={title} onChange={(e) => setTitle(e.currentTarget.value)} placeholder="Add a step, like “Outline”" autoComplete="off" />
      <label className="visually-hidden" htmlFor={`step-day-${itemId}`}>Day for this step</label>
      <select id={`step-day-${itemId}`} name="day" className="input" style={{ width: "auto" }}>
        <option value="">Any day</option>
        {days.map((key) => <option key={key} value={key}>{key === today ? "Today" : dayLabel(key)}</option>)}
      </select>
      <button className="btn" disabled={!title.trim()}>Add</button>
    </form>
  );
}

/** US-27: change a task you added. Course is picked from your courses, so a typo can't create a new one. */
function EditForm({ item, done }: { item: Item; done: () => void }) {
  const { state } = useApp();
  const [error, setError] = useState<string | null>(null);
  const courses = [...new Set(state.items.map((i) => i.course))].filter((c) => c !== "Other").sort();
  const due = new Date(item.due);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title")).trim();
    const date = String(data.get("date"));
    const time = String(data.get("time")) || "23:59";
    if (!title || !date) {
      setError(!title ? "Give the task a title." : "Pick a date.");
      (event.currentTarget.elements.namedItem(!title ? "title" : "date") as HTMLElement).focus();
      return;
    }
    editTask(item.id, { title, course: String(data.get("course")) || "Other", due: `${date}T${time}` });
    done();
  }
  return (
    <form className="inline-form" onSubmit={submit} noValidate>
      <label className="field">Title<input name="title" defaultValue={item.title} aria-invalid={error === "Give the task a title."} aria-describedby={error ? "edit-error" : undefined} /></label>
      <label className="field">Course
        <select name="course" defaultValue={item.course === "Other" ? "" : item.course}>
          <option value="">{courseLabel("Other")}</option>
          {courses.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <div className="field-row">
        <label className="field">Date<input name="date" type="date" defaultValue={dateField(due)} /></label>
        <label className="field">Time<input name="time" type="time" defaultValue={due.toTimeString().slice(0, 5)} /></label>
      </div>
      {error && <p id="edit-error" className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="btn primary">Save</button>
        <button type="button" className="btn ghost" onClick={done}>Cancel</button>
      </div>
    </form>
  );
}
