"use client";

import { BookOpen, FileText, FolderKanban, GraduationCap, ListChecks, PenLine, Presentation } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, DragEvent } from "react";
import { formatDue } from "../../lib/dates.ts";
import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import type { Reason } from "../../lib/planner.ts";
import { dueIn } from "../../lib/priorities.ts";
import { STATUS_LABEL, taskStatus, taskType, typeLabel } from "../../lib/task-types.ts";
import type { TaskStatus, TaskType } from "../../lib/task-types.ts";
import { useApp } from "./shell.tsx";

export const NO_COURSE = "Other";
/** The course name as a student says it: without Canvas's section and term code ("-BAR/26-27"). */
export const courseLabel = (course: string) =>
  course === NO_COURSE || !course ? "No course" : course.replace(/\s*[-–]\s*[A-Z]{2,6}\/\d{2}-\d{2}$/, "") || course;

/**
 * A circular check, Things-style. Ticking it fills and draws the tick first,
 * then the task leaves the list, so the student sees it land.
 */
export function Check({ item, done, onToggle, label }: { item?: Item; done: boolean; onToggle: () => void; label?: string }) {
  const reduce = useReducedMotion();
  const name = label ?? item?.title ?? "task";
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setPending(false), [done]);
  const shown = done || pending;
  return (
    <button
      type="button" className="check" aria-pressed={shown}
      aria-label={done ? `Mark “${name}” not done` : `Mark “${name}” done`}
      onClick={(event) => {
        event.stopPropagation();
        if (pending) return;
        if (done || reduce) { onToggle(); return; }
        setPending(true);
        timer.current = setTimeout(onToggle, 320);
      }}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <motion.path
          d="M3.5 8.5 L6.6 11.4 L12.5 4.8"
          initial={false}
          animate={{ pathLength: shown ? 1 : 0, opacity: shown ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
    </button>
  );
}

/** Course identity: the hue as a small book-spine mark, the name in words. No emoji. */
export function CourseTag({ course, short }: { course: string; short?: boolean }) {
  const { courseHue } = useApp();
  const hue = courseHue(course);
  return (
    <span className="course-tag">
      <span className="spine" style={hue === null ? { background: "var(--rule-strong)" } : ({ "--hue": hue } as CSSProperties)} aria-hidden="true" />
      {!short && <span className="name">{courseLabel(course)}</span>}
    </span>
  );
}

export const toneOf = (item: Item, now: Date) => {
  const left = dueTime(item) - now.getTime();
  return item.done ? "calm" : left < 24 * 3_600_000 ? "urgent" : left < 72 * 3_600_000 ? "soon" : "calm";
};

/** The date-due slip: the date stamped in mono, and how soon in the student's words. */
export function Slip({ item }: { item: Item }) {
  const { now } = useApp();
  return (
    <span className="slip" data-tone={toneOf(item, now)}>
      <time dateTime={item.due}>{formatDue(item).replace(", all day", "")}</time>
      <span className="when">{item.done ? "Done" : item.allDay ? "All day" : dueIn(item, now)}</span>
    </span>
  );
}

export function ReasonTag({ reason }: { reason: Reason }) {
  return <span className="reason" data-tone={reason.tone}>{reason.label}</span>;
}

/** Why a task ranks where it does, set as plain words joined by a middle dot. */
export function Reasons({ reasons, label = "Why this comes first" }: { reasons: Reason[]; label?: string }) {
  if (!reasons.length) return null;
  return (
    <p className="reasons desk-why" aria-label={label}>
      {reasons.map((reason, i) => (
        <span key={reason.label}>{i > 0 && <span className="sep" aria-hidden="true">·</span>}<ReasonTag reason={reason} /></span>
      ))}
    </p>
  );
}

/** US-57: how far along the student's own steps are, as "2 of 4 steps". */
function StepCount({ item }: { item: Item }) {
  const { state } = useApp();
  const steps = state.plans[item.id]?.steps ?? [];
  if (!steps.length) return null;
  const done = steps.filter((step) => step.done).length;
  return <span className="tag"><ListChecks size={13} aria-hidden="true" /><span className="num">{done} of {steps.length}</span> steps</span>;
}

export const TYPE_ICON: Record<TaskType, LucideIcon> = {
  exam: GraduationCap,
  presentation: Presentation,
  project: FolderKanban,
  assignment: FileText,
};

/** The coloured label for the kind of work: red exam, orange presentation, plum project, blue assignment. */
export function TypeLabel({ item }: { item: Item }) {
  const type = taskType(item);
  return <span className="type-label" data-type={type}>{typeLabel(type)}</span>;
}

/** Where the work stands, worked out from the task, its steps and the focus time logged on it. */
export function useStatus(item: Item): TaskStatus {
  const { state, now } = useApp();
  const minutes = state.sessions.filter((session) => session.itemId === item.id).reduce((sum, session) => sum + session.minutes, 0);
  return taskStatus(item, state.plans[item.id], minutes, now);
}

export function StatusPill({ item }: { item: Item }) {
  const status = useStatus(item);
  return <span className="status" data-status={status}>{STATUS_LABEL[status]}</span>;
}

/** The marks on a task. `compact` (list rows) keeps only the type and step progress. */
export function Marks({ item, hideType, compact }: { item: Item; hideType?: boolean; compact?: boolean }) {
  return (
    <>
      {!hideType && <TypeLabel item={item} />}
      <StepCount item={item} />
      {!compact && item.source === "manual" && <span className="tag mine"><PenLine size={13} aria-hidden="true" />Yours</span>}
      {!compact && item.source === "canvas" && (item.brief || item.instructions) && <span className="tag"><BookOpen size={13} aria-hidden="true" />Brief</span>}
    </>
  );
}

export const dragId = (event: DragEvent, id: string) => {
  event.dataTransfer.setData("text/aryon-item", id);
  event.dataTransfer.effectAllowed = "move";
};

/** One catalogue row: check, title and course, the reason it ranks here, the date slip. */
export function TaskRow({ item, reason, hideCourse, draggable }: { item: Item; reason?: Reason; hideCourse?: boolean; draggable?: boolean }) {
  const { complete, reopen, openTask, activeId } = useApp();
  return (
    <div
      className="row" data-done={item.done} data-active={activeId === item.id}
      draggable={draggable || undefined}
      onDragStart={draggable ? (event) => dragId(event, item.id) : undefined}
    >
      <Check item={item} done={item.done} onToggle={() => (item.done ? reopen(item) : complete(item))} />
      <button type="button" className="open" onClick={() => openTask(item.id)} aria-haspopup="dialog">
        <span className="title">{item.title}</span>
        <span className="sub">
          {!hideCourse && <CourseTag course={item.course} />}
          {reason && <span>{reason.label}</span>}
          <Marks item={item} compact />
        </span>
      </button>
      <Slip item={item} />
    </div>
  );
}
