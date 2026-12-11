import { absenceSummary } from "./absences.ts";
import type { Absence, AbsenceRules } from "./absences.ts";
import { HOUR } from "./dates.ts";
import { msg } from "./i18n.ts";
import { isExam } from "./exams.ts";
import { dueTime } from "./items.ts";
import type { Item } from "./items.ts";
import { OVERDUE_WINDOW } from "./priorities.ts";

/**
 * Deadline management: what needs the student's attention right now, from
 * their own data. The 24 hour reminder is the in-app half of US-30; email
 * reminders still need accounts (see docs/reminder-plan.md).
 */
export type Alert = {
  id: string;
  kind: "overdue" | "due-soon" | "exam" | "absence";
  title: string;
  detail: string;
  itemId?: string;
  course: string;
  /** Lower comes first. */
  rank: number;
};

export function alerts(items: Item[], absences: Record<string, Absence>, now: number, rules?: AbsenceRules): Alert[] {
  const list: Alert[] = [];
  const words = msg().alertText;
  for (const item of items) {
    if (item.done) continue;
    const left = dueTime(item) - now;
    if (left < 0 && left >= -OVERDUE_WINDOW) {
      list.push({ id: `overdue-${item.id}`, kind: "overdue", title: item.title, detail: words.overdue, itemId: item.id, course: item.course, rank: 0 });
    } else if (left >= 0 && left < 24 * HOUR) {
      const hours = Math.max(1, Math.round(left / HOUR));
      list.push({ id: `soon-${item.id}`, kind: "due-soon", title: item.title, detail: words.dueInHours(hours), itemId: item.id, course: item.course, rank: 1 });
    } else if (isExam(item) && left >= 24 * HOUR && left < 72 * HOUR) {
      const days = Math.round(left / (24 * HOUR));
      list.push({ id: `exam-${item.id}`, kind: "exam", title: item.title, detail: words.examInDays(days), itemId: item.id, course: item.course, rank: 2 });
    }
  }
  for (const [course, absence] of Object.entries(absences)) {
    const summary = absenceSummary(absence, rules);
    if (summary.status === "ok") continue;
    list.push({
      id: `absence-${course}`, kind: "absence", course, rank: 3,
      title: summary.status === "over" ? words.overAbsence(course) : words.nearAbsence(course),
      detail: summary.status === "over" ? words.overDetail : words.leftDetail(summary.left),
    });
  }
  return list.sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title));
}

/** Items that should get a browser reminder now: due within 24 hours, not done, not reminded yet. */
export function remindersDue(items: Item[], reminded: string[], now: number): Item[] {
  const sent = new Set(reminded);
  return items.filter((item) => !item.done && !sent.has(item.id) && dueTime(item) > now && dueTime(item) - now <= 24 * HOUR);
}

export type FocusSession = { id: string; itemId: string | null; start: string; minutes: number };

/** Minutes of focus started on the same calendar day as `day`. */
export function focusMinutesOn(sessions: FocusSession[], day: Date): number {
  return sessions.filter((session) => new Date(session.start).toDateString() === day.toDateString()).reduce((sum, session) => sum + session.minutes, 0);
}

/** Total focus minutes logged on one item. */
export const focusMinutesFor = (sessions: FocusSession[], itemId: string) =>
  sessions.filter((session) => session.itemId === itemId).reduce((sum, session) => sum + session.minutes, 0);
