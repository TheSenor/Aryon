import type { Item } from "./items.ts";
import { dueTime } from "./items.ts";

const examTitle = /\b(exams?|quizz?es|quiz|midterms?|tests?|ex[aá]men(?:es)?|parciales?|parcial|pruebas?)\b/i;

export function isExam(item: Pick<Item, "title" | "isExam">): boolean {
  return item.isExam ?? (examTitle.test(item.title) || /^finals?$/i.test(item.title.trim()));
}

export function upcomingExams(items: Item[], now: number): Item[] {
  return items.filter(item => !item.done && isExam(item) && dueTime(item) >= now)
    .sort((a, b) => dueTime(a) - dueTime(b) || a.title.localeCompare(b.title));
}
