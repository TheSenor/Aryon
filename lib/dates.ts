import { msg } from "./i18n.ts";
import type { Item } from "./items.ts";

export const HOUR = 3_600_000;

// Browser dates already follow the student's own time zone.
/** The locale for dates in the student's language: "en-GB" or "es-ES". */
export const locale = () => msg().locale;
const part = (date: Date, options: Intl.DateTimeFormatOptions) => date.toLocaleDateString(locale(), options).replace(".", "");

export const weekday = (date: Date) => part(date, { weekday: "short" });
export const month = (date: Date) => part(date, { month: "short" });

export const formatTime = (date: Date) =>
  date.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" });

/** "Thu 4 Dec, 23:59" */
export function formatDue({ due, allDay }: Pick<Item, "due" | "allDay">): string {
  const date = new Date(due);
  return `${weekday(date)} ${date.getDate()} ${month(date)}, ${allDay ? msg().allDayLower : formatTime(date)}`;
}

/** Today and the six days after it. */
export function nextSevenDays(now: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i));
}

export const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** "2026-12-04", as date fields expect it. */
export const dateField = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
