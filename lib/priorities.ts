import { HOUR } from "./dates.ts";
import { msg } from "./i18n.ts";
import { dueTime } from "./items.ts";
import type { Item } from "./items.ts";

export type Priority = "High" | "Medium" | "Low";
export type Status = "Overdue" | "To do";

export type Ranked = { item: Item; priority: Priority; status: Status };

/**
 * Late work older than this is left out: a Canvas feed holds the whole term,
 * so old missed items would otherwise fill the list for good.
 */
export const OVERDUE_WINDOW = 7 * 24 * HOUR;

/** High in the last 24 hours (or late), Medium within 72 hours, Low after that. */
export function priorityOf(item: Pick<Item, "due">, now: number): Priority {
  const left = dueTime(item) - now;
  if (left < 24 * HOUR) return "High";
  if (left < 72 * HOUR) return "Medium";
  return "Low";
}

/** How soon, in words a student would use: "Due tonight", "Due tomorrow", "Due in 3 days". */
export function dueIn(item: Pick<Item, "due">, now: Date): string {
  const due = new Date(item.due);
  const words = msg().due;
  if (due.getTime() < now.getTime()) return words.late;
  const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((day(due) - day(now)) / (24 * HOUR));
  if (days === 0) return due.getHours() >= 18 ? words.tonight : words.today;
  if (days === 1) return words.tomorrow;
  return words.inDays(days);
}

/**
 * The most urgent unfinished tasks (US-49): late work first, then the nearest
 * deadline. Exams will weigh in once US-53 can spot them in the Canvas data.
 */
export function topPriorities(items: Item[], now: number, count = 3): Ranked[] {
  return items
    .filter((item) => !item.done && dueTime(item) >= now - OVERDUE_WINDOW)
    .sort((a, b) => dueTime(a) - dueTime(b) || a.title.localeCompare(b.title))
    .slice(0, count)
    .map((item) => ({
      item,
      priority: priorityOf(item, now),
      status: dueTime(item) < now ? "Overdue" : "To do",
    }));
}
