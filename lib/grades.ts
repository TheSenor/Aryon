import { dueTime } from "./items.ts";
import type { CourseGrade, Item } from "./items.ts";

/** "84.5%", without trailing zeros. */
export const formatPercent = (score: number) => `${Math.round(score * 10) / 10}%`;

/** "8.5 / 10", or "8.5 points" when Canvas gives no maximum. */
export function formatScore({ score, outOf }: NonNullable<Item["grade"]>): string {
  const n = (value: number) => String(Math.round(value * 100) / 100);
  return outOf ? `${n(score)} / ${n(outOf)}` : `${n(score)} ${score === 1 ? "point" : "points"}`;
}

/**
 * US-54: what Canvas says about one course. `undefined` means Aryon has no
 * grade data for it (a calendar link); `null` means the teacher hides the total.
 */
export function courseGrade(grades: CourseGrade[], course: string): number | null | undefined {
  const found = grades.find((grade) => grade.course === course);
  return found ? found.score : undefined;
}

/** The released grades of one course, most recent first. */
export const gradedWork = (items: Item[], course: string) =>
  items.filter((item) => item.course === course && item.grade).sort((a, b) => dueTime(b) - dueTime(a));
