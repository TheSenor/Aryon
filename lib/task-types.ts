import { HOUR } from "./dates.ts";
import { dueTime } from "./items.ts";
import type { Item } from "./items.ts";
import type { Plan } from "./planner.ts";

/**
 * What kind of work a task is. Canvas has no such field, so Aryon reads it
 * from the title (English and Spanish) and the student can change it.
 */
export type TaskType = "exam" | "presentation" | "project" | "assignment";

export const TASK_TYPES: { value: TaskType; label: string }[] = [
  { value: "exam", label: "Exam" },
  { value: "presentation", label: "Presentation" },
  { value: "project", label: "Project" },
  { value: "assignment", label: "Assignment" },
];

export const typeLabel = (type: TaskType) => TASK_TYPES.find((t) => t.value === type)!.label;

const word = (pattern: string) => new RegExp(`(?<!\\p{L})(${pattern})(?!\\p{L})`, "iu");

/** "Final" alone is left out: "Final report" is not an exam. */
const EXAM = word("exams?|midterms?|tests?|quiz(?:zes)?|ex[aá]men(?:es)?|parcial(?:es)?|partials?|pruebas?");
const PRESENTATION = word("presentations?|presentaci[oó]n(?:es)?|pitch(?:es)?|defensa|speech|exposici[oó]n");
const PROJECT = word("projects?|proyectos?|group work|trabajo (?:final|grupal|en grupo|obligatorio)|capstone|case study|caso pr[aá]ctico");

type Typed = Pick<Item, "title" | "kind" | "type">;

/** The type the title suggests, ignoring the student's own choice. */
export function guessType(item: Pick<Item, "title" | "kind">): TaskType {
  if (item.kind === "exam" || EXAM.test(item.title)) return "exam";
  if (PRESENTATION.test(item.title)) return "presentation";
  if (PROJECT.test(item.title)) return "project";
  return "assignment";
}

/** The student's choice wins; otherwise the guess from the title. */
export const taskType = (item: Typed): TaskType => item.type ?? guessType(item);

export type TaskStatus = "not-started" | "in-progress" | "done" | "late";

export const STATUS_LABEL: Record<TaskStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  done: "Done",
  late: "Late",
};

/**
 * Where the work stands, from what Aryon knows: done, past its deadline,
 * started (a step ticked off or focus time logged), or not started.
 */
export function taskStatus(item: Item, plan: Plan | undefined, focusMinutes: number, now: Date): TaskStatus {
  if (item.done) return "done";
  if (dueTime(item) < now.getTime()) return "late";
  if (focusMinutes > 0 || plan?.steps?.some((step) => step.done)) return "in-progress";
  return "not-started";
}

const startOfDay = (time: number) => {
  const date = new Date(time);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

/** Whole calendar days until it's due: 0 today, negative once late. */
export const daysUntil = (item: Pick<Item, "due">, now: Date) =>
  Math.round((startOfDay(dueTime(item)) - startOfDay(now.getTime())) / (24 * HOUR));

/** "Today", "Tomorrow", "4 days", "2 days late". */
export function daysLabel(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "1 day late";
  return days < 0 ? `${-days} days late` : `${days} days`;
}
