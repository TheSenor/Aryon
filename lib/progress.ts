import type { Item } from "./items.ts";

export type CourseProgress = {
  course: string;
  done: number;
  total: number;
  /** Whole number from 0 to 100. */
  percent: number;
};

/**
 * How many of each course's Canvas assignments are marked done (US-51).
 * Only items from the feed count, so the total grows when Canvas publishes new
 * work. Manual tasks are the student's own notes, not course assignments.
 */
export function courseProgress(items: Item[]): CourseProgress[] {
  const courses = new Map<string, { done: number; total: number }>();
  for (const item of items) {
    if (item.source !== "canvas") continue;
    const count = courses.get(item.course) ?? { done: 0, total: 0 };
    count.total += 1;
    if (item.done) count.done += 1;
    courses.set(item.course, count);
  }
  return [...courses]
    .map(([course, { done, total }]) => ({ course, done, total, percent: Math.round((done / total) * 100) }))
    .sort((a, b) => a.course.localeCompare(b.course));
}
