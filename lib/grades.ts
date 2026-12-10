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

/** US-44: a grade the student typed in, for work Canvas doesn't grade or a calendar link. */
export type MyGrade = { id: string; course: string; title: string; score: number; outOf: number };

/** One grade as a percentage, whatever its scale. */
export type ScaledGrade = { id: string; title: string; score: number; outOf: number; mine: boolean };

/** Canvas grades with a maximum, and the student's own, most recent first for Canvas. */
export function allGrades(items: Item[], mine: MyGrade[], course: string): ScaledGrade[] {
  const fromCanvas = gradedWork(items, course)
    .filter((item) => item.grade!.outOf)
    .map((item) => ({ id: item.id, title: item.title, score: item.grade!.score, outOf: item.grade!.outOf!, mine: false }));
  const typed = mine.filter((grade) => grade.course === course).map((grade) => ({ ...grade, mine: true }));
  return [...typed, ...fromCanvas];
}

/** US-44: the plain average of a course's grades, each as a percentage. Null with no grades. */
export function courseAverage(grades: ScaledGrade[]): number | null {
  const scaled = grades.filter((grade) => grade.outOf > 0).map((grade) => (grade.score / grade.outOf) * 100);
  return scaled.length ? scaled.reduce((sum, value) => sum + value, 0) / scaled.length : null;
}
