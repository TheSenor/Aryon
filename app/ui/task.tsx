"use client";

import { BookOpen, Calculator, CircleDashed, Compass, Dna, Feather, FileText, FolderKanban, Globe, GraduationCap, Landmark, Leaf, Lightbulb, ListChecks, Map, Microscope, Music, Palette, PenLine, Presentation, Puzzle, Ruler, Telescope } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, DragEvent } from "react";
import { formatDue } from "../../lib/dates.ts";
import { dueTime } from "../../lib/items.ts";
import type { Item } from "../../lib/items.ts";
import type { Reason } from "../../lib/planner.ts";
import { dueIn } from "../../lib/priorities.ts";
import type { CourseIcon as CourseIconName } from "../../lib/course-identity.ts";
import { msg } from "../../lib/i18n.ts";
import { useT } from "./lang.tsx";
import { priorityOf } from "../../lib/priorities.ts";
import { statusLabel, taskStatus, taskType, typeLabel } from "../../lib/task-types.ts";
import type { TaskStatus, TaskType } from "../../lib/task-types.ts";
import { useApp } from "./shell.tsx";

export const NO_COURSE = "Other";
/** The course name as a student says it: without Canvas's section and term code ("-BAR/26-27"). */
export const courseLabel = (course: string) =>
  course === NO_COURSE || !course ? msg().noCourse : course.replace(/\s*[-–]\s*[A-Z]{2,6}\/\d{2}-\d{2}$/, "") || course;

/**
 * A circular check, Things-style. Ticking it fills and draws the tick first,
 * then the task leaves the list, so the student sees it land. The toggle gets
 * the check itself, so the confetti can start from it.
 */
export function Check({ item, done, onToggle, label }: { item?: Item; done: boolean; onToggle: (from: HTMLElement) => void; label?: string }) {
  const reduce = useReducedMotion();
  const t = useT();
  const name = label ?? item?.title ?? t.task;
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setPending(false), [done]);
  const shown = done || pending;
  return (
    <button
      type="button" className="check" aria-pressed={shown}
      aria-label={done ? t.markNotDone(name) : t.markDone(name)}
      onClick={(event) => {
        event.stopPropagation();
        const from = event.currentTarget;
        if (pending) return;
        if (done || reduce) { onToggle(from); return; }
        setPending(true);
        timer.current = setTimeout(() => onToggle(from), 320);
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

const COURSE_ICON: Record<CourseIconName, LucideIcon> = {
  "book-open": BookOpen, compass: Compass, leaf: Leaf, microscope: Microscope, palette: Palette, puzzle: Puzzle,
  ruler: Ruler, music: Music, globe: Globe, dna: Dna, landmark: Landmark, telescope: Telescope, map: Map,
  feather: Feather, lightbulb: Lightbulb, calculator: Calculator,
};

/** The course's line icon in its hue (US-52). "No course" gets a quiet dashed circle. */
export function CourseIcon({ course, size = 13 }: { course: string; size?: number }) {
  const { courseHue, courseIcon } = useApp();
  const hue = courseHue(course);
  const name = courseIcon(course);
  const Icon = name ? COURSE_ICON[name] : CircleDashed;
  return (
    <Icon
      size={size} strokeWidth={2} aria-hidden="true" className="course-icon" data-nohue={hue === null || undefined}
      style={hue === null ? undefined : ({ "--hue": hue } as CSSProperties)}
    />
  );
}

/** Course identity: the course's icon in its colour, and the name in words. No emoji. */
export function CourseTag({ course, short }: { course: string; short?: boolean }) {
  return (
    <span className="course-tag">
      <CourseIcon course={course} />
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
  const t = useT();
  return (
    <span className="slip" data-tone={toneOf(item, now)}>
      <time dateTime={item.due}>{formatDue(item).replace(`, ${t.allDayLower}`, "")}</time>
      <span className="when">{item.done ? t.done : item.allDay ? t.allDay : dueIn(item, now)}</span>
    </span>
  );
}

export function ReasonTag({ reason }: { reason: Reason }) {
  return <span className="reason" data-tone={reason.tone}>{reason.label}</span>;
}

/** Why a task ranks where it does, set as plain words joined by a middle dot. */
export function Reasons({ reasons, label }: { reasons: Reason[]; label?: string }) {
  const t = useT();
  if (!reasons.length) return null;
  return (
    <p className="reasons desk-why" aria-label={label ?? t.whyFirst}>
      {reasons.map((reason, i) => (
        <span key={reason.label}>{i > 0 && <span className="sep" aria-hidden="true">·</span>}<ReasonTag reason={reason} /></span>
      ))}
    </p>
  );
}

/** US-57: how far along the student's own steps are, as "2 of 4 steps". */
function StepCount({ item }: { item: Item }) {
  const { state } = useApp();
  const t = useT();
  const steps = state.plans[item.id]?.steps ?? [];
  if (!steps.length) return null;
  const done = steps.filter((step) => step.done).length;
  return <span className="tag"><ListChecks size={13} aria-hidden="true" /><span className="num">{t.stepsOf(done, steps.length)}</span> {t.steps}</span>;
}

export const TYPE_ICON: Record<TaskType, LucideIcon> = {
  exam: GraduationCap,
  presentation: Presentation,
  project: FolderKanban,
  assignment: FileText,
};

/** The coloured label for the kind of work: red exam, orange presentation, plum project, blue assignment. */
export function TypeLabel({ item }: { item: Item }) {
  useT();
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
  useT();
  return <span className="status" data-status={status}>{statusLabel(status)}</span>;
}

/** How pressing the deadline is: high within a day (or late), medium within three, low after. */
export function PriorityMark({ item }: { item: Item }) {
  const { now } = useApp();
  const t = useT();
  const level = priorityOf(item, now.getTime());
  return <span className="priority" data-level={level.toLowerCase()}><span className="bars" aria-hidden="true"><i /><i /><i /></span>{t.priority[level]}</span>;
}

/** The marks on a task. `compact` (list rows) keeps only the type and step progress. */
export function Marks({ item, hideType, compact }: { item: Item; hideType?: boolean; compact?: boolean }) {
  const t = useT();
  return (
    <>
      {!hideType && <TypeLabel item={item} />}
      <StepCount item={item} />
      {!compact && item.source === "manual" && <span className="tag mine"><PenLine size={13} aria-hidden="true" />{t.yours}</span>}
      {!compact && item.source === "canvas" && (item.brief || item.instructions) && <span className="tag"><BookOpen size={13} aria-hidden="true" />{t.brief}</span>}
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
      <Check item={item} done={item.done} onToggle={(from) => (item.done ? reopen(item) : complete(item, from))} />
      <button type="button" className="open" onClick={(event) => openTask(item.id, event.currentTarget.closest(".row"))} aria-haspopup="dialog">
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
