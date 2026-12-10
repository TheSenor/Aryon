import { HOUR } from "./dates.ts";
import { dueTime } from "./items.ts";
import type { Item } from "./items.ts";
import { taskType } from "./task-types.ts";

/**
 * US-53: Canvas has no "exam" type, so Aryon infers it from a quiz or an exam
 * word in the title (rule from T-01, see lib/task-types.ts). The student can
 * change the type of any task, and their choice wins.
 */
export const isExam = (item: Pick<Item, "title" | "kind" | "type">) => taskType(item) === "exam";

/** How far ahead Focus looks for exams. */
export const EXAM_WINDOW = 30 * 24 * HOUR;

export type UpcomingExam = { item: Item; daysLeft: number };

const startOfDay = (time: number) => {
  const date = new Date(time);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

/** Unfinished exams in the next 30 days, nearest first, with whole days left. */
export function upcomingExams(items: Item[], now: number): UpcomingExam[] {
  return items
    .filter((item) => !item.done && isExam(item) && dueTime(item) >= now && dueTime(item) <= now + EXAM_WINDOW)
    .sort((a, b) => dueTime(a) - dueTime(b))
    .map((item) => ({ item, daysLeft: Math.round((startOfDay(dueTime(item)) - startOfDay(now)) / (24 * HOUR)) }));
}

/** "Today", "Tomorrow", "In 5 days". */
export const daysLeftLabel = (days: number) => (days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`);

/** The courses to start studying for, in the order of their next exam. */
export const coursesToStudy = (exams: UpcomingExam[]) => [...new Set(exams.map((exam) => exam.item.course))];
