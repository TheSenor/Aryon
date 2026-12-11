import { dateField, HOUR, isSameDay, locale } from "./dates.ts";
import { msg } from "./i18n.ts";
import { isExam } from "./exams.ts";
import { dueTime } from "./items.ts";
import type { Item } from "./items.ts";
import { OVERDUE_WINDOW } from "./priorities.ts";

/**
 * The student's own plan for an item. Kept apart from the item itself, by id,
 * so a Canvas refresh never overwrites it (product principle 5).
 */
export type Step = { id: string; title: string; done: boolean; /** "2026-12-14" */ day?: string };
export type Plan = {
  /** The day the student plans to work on it, "2026-12-14". */ day?: string;
  steps?: Step[];
  /** The student's own notes on the task, kept on this device. */ notes?: string;
};
export type Plans = Record<string, Plan>;

const DAY = 24 * HOUR;
const startOfDay = (time: number) => {
  const date = new Date(time);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};
/** Whole calendar days from now until the item is due; negative when late. */
export const daysUntil = (item: Pick<Item, "due">, now: number) => Math.round((startOfDay(dueTime(item)) - startOfDay(now)) / DAY);

/** Steps done out of the steps planned, or null with no steps. */
export function stepProgress(plan?: Plan): { done: number; total: number } | null {
  const steps = plan?.steps ?? [];
  return steps.length ? { done: steps.filter((step) => step.done).length, total: steps.length } : null;
}

export type Reason = { label: string; tone: "urgent" | "soon" | "plan" | "calm" };
export type Scored = { item: Item; score: number; reasons: Reason[] };

/**
 * Smart prioritization: one score per unfinished item, with the reasons a
 * student would give for it. Rules, not a model: deadline first, then exams
 * (they need preparation, not only a hand-in), then the student's own plan.
 */
export function scoreItem(item: Item, now: number, plan?: Plan): Scored {
  const left = dueTime(item) - now;
  const reasons: Reason[] = [];
  const words = msg().reasons;
  let score: number;
  if (left < 0) {
    score = 100;
    reasons.push({ label: words.overdue, tone: "urgent" });
  } else if (left < 24 * HOUR) {
    score = 85;
    reasons.push({ label: words.within24, tone: "urgent" });
  } else if (left < 48 * HOUR) {
    score = 65;
    reasons.push({ label: words.tomorrowOrAfter, tone: "soon" });
  } else if (left < 72 * HOUR) {
    score = 50;
    reasons.push({ label: words.within3, tone: "soon" });
  } else {
    const days = daysUntil(item, now);
    score = Math.max(5, 40 - days * 3);
    reasons.push({ label: words.inDays(days), tone: "calm" });
  }
  if (isExam(item) && left >= 0 && left < 10 * DAY) {
    score += 15;
    reasons.push({ label: words.exam, tone: "soon" });
  }
  if (plan?.day && plan.day <= dateField(new Date(now))) {
    score += 20;
    reasons.push({ label: plan.day === dateField(new Date(now)) ? words.plannedToday : words.plannedEarlier, tone: "plan" });
  }
  const progress = stepProgress(plan);
  if (progress && progress.done > 0 && progress.done < progress.total) {
    score += 5;
    reasons.push({ label: words.started(progress.done, progress.total), tone: "plan" });
  }
  return { item, score, reasons };
}

/** Unfinished work, best first. Late work older than a week is left out, as in Top 3 (US-49). */
export function rankItems(items: Item[], plans: Plans, now: number): Scored[] {
  return items
    .filter((item) => !item.done && dueTime(item) >= now - OVERDUE_WINDOW)
    .map((item) => scoreItem(item, now, plans[item.id]))
    .sort((a, b) => b.score - a.score || dueTime(a.item) - dueTime(b.item) || a.item.title.localeCompare(b.item.title));
}

export type DayLoad = { day: Date; key: string; due: Item[]; planned: Item[]; steps: { item: Item; step: Step }[]; heavy: boolean };

/** What each day holds: work due that day, work planned for it, and planned steps. */
export function weekLoad(items: Item[], plans: Plans, days: Date[]): DayLoad[] {
  return days.map((day) => {
    const key = dateField(day);
    const due = items.filter((item) => isSameDay(new Date(item.due), day));
    const planned = items.filter((item) => plans[item.id]?.day === key && !isSameDay(new Date(item.due), day));
    const steps = items.flatMap((item) => (plans[item.id]?.steps ?? []).filter((step) => step.day === key).map((step) => ({ item, step })));
    // A heavy day: three or more unfinished deadlines (US-20).
    return { day, key, due, planned, steps, heavy: due.filter((item) => !item.done).length >= 3 };
  });
}

/** Today and the six days after it, starting from any day. */
export function sevenDaysFrom(start: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

/**
 * Study plan for an exam: up to three sessions on the lightest days before it,
 * never on the exam day itself, earliest first. Days already holding a
 * session for this exam are kept.
 */
export function suggestStudyDays(exam: Item, items: Item[], plans: Plans, now: number, sessions = 3): string[] {
  const examDay = startOfDay(dueTime(exam));
  const today = startOfDay(now);
  const candidates: Date[] = [];
  for (let t = today; t < examDay; t = startOfDay(t + DAY + HOUR)) candidates.push(new Date(t));
  if (!candidates.length) return [];
  const load = weekLoad(items.filter((item) => !item.done), plans, candidates);
  const busy = (entry: DayLoad) => entry.due.length * 2 + entry.planned.length + entry.steps.length;
  const picked = [...load]
    // Lightest first; among equals, spread them out by preferring later days, closer to the exam.
    .sort((a, b) => busy(a) - busy(b) || b.day.getTime() - a.day.getTime())
    .slice(0, Math.min(sessions, candidates.length))
    .map((entry) => entry.key)
    .sort();
  return picked;
}

export type Briefing = { greeting: string; headline: string; lines: string[] };

/**
 * The daily briefing, written from the student's own data by fixed rules.
 * Every sentence states a fact Aryon can show, never a guess.
 */
export function dailyBriefing(items: Item[], plans: Plans, now: Date, focusMinutesToday = 0): Briefing {
  const t = now.getTime();
  const hour = now.getHours();
  const words = msg().briefing;
  const greeting = hour < 5 ? words.late : hour < 12 ? words.morning : hour < 18 ? words.afternoon : words.evening;
  const open = items.filter((item) => !item.done);
  const ranked = rankItems(open, plans, t);
  const overdue = ranked.filter((entry) => dueTime(entry.item) < t);
  const next48 = open.filter((item) => dueTime(item) >= t && dueTime(item) < t + 48 * HOUR);
  const first = ranked[0];

  let headline: string;
  if (!first) headline = words.clear;
  else if (overdue.length) headline = words.overdue(overdue.length);
  else if (next48.length) headline = words.next48(next48.length);
  else headline = words.lighter;

  const lines: string[] = [];
  const exams = open
    .filter((item) => isExam(item) && dueTime(item) >= t && dueTime(item) < t + 14 * DAY)
    .sort((a, b) => dueTime(a) - dueTime(b));
  if (exams[0]) {
    const days = daysUntil(exams[0], t);
    const studied = (plans[exams[0].id]?.steps ?? []).length;
    lines.push(words.exam(exams[0].title, exams[0].course.replace(/\s*[-–]\s*[A-Z]{2,6}\/\d{2}-\d{2}$/, ""), days, studied));
  }
  const week = weekLoad(open, plans, sevenDaysFrom(now));
  const heaviest = [...week].sort((a, b) => b.due.length - a.due.length)[0];
  if (heaviest && heaviest.heavy) {
    const day = heaviest.day.toLocaleDateString(locale(), { weekday: "long" });
    const when = isSameDay(heaviest.day, now) ? words.today : day.charAt(0).toUpperCase() + day.slice(1);
    lines.push(words.heaviest(when, heaviest.due.length));
  }
  const plannedToday = open.filter((item) => plans[item.id]?.day === dateField(now)).length;
  if (plannedToday) lines.push(words.planned(plannedToday));
  if (focusMinutesToday > 0) lines.push(words.focus(focusMinutesToday));
  return { greeting, headline, lines };
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
// Spanish too, so a student can type "vie 18:00" or "14 dic" in either language.
const DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const plain = (word: string) => word.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const monthOf = (word: string) => {
  const lower = plain(word);
  const en = MONTHS.findIndex((name) => lower.startsWith(name));
  return en >= 0 ? en : MESES.findIndex((name) => lower.startsWith(name));
};

export type QuickAdd = { title: string; course: string | null; due: string | null };

/**
 * Reads a one-line task like "Essay draft fri 18:00 #marketing".
 * Dates: today, tomorrow, a weekday (next one, today counts), "14 dec" or "14/12";
 * the Spanish words work too (hoy, mañana, vie, 14 dic).
 * Times: "18:00", "6pm", "9am". "#name" picks the first known course that starts
 * with or contains it. Unknown words stay in the title.
 */
export function parseQuickAdd(text: string, courses: string[], now: Date): QuickAdd {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const kept: string[] = [];
  let date: Date | null = null;
  let time: string | null = null;
  let course: string | null = null;
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const lower = plain(word);
    const day = (offset: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    if (word.startsWith("#") && word.length > 1) {
      const wanted = lower.slice(1).replaceAll("-", " ");
      course = courses.find((c) => c.toLowerCase().startsWith(wanted)) ?? courses.find((c) => c.toLowerCase().includes(wanted)) ?? word.slice(1);
      continue;
    }
    if (lower === "today" || lower === "hoy") { date = day(0); continue; }
    if (lower === "tomorrow" || lower === "tmr" || lower === "manana") { date = day(1); continue; }
    const english = WEEKDAYS.findIndex((name) => lower.length >= 3 && name.startsWith(lower));
    const weekday = english >= 0 ? english : DIAS.findIndex((name) => lower.length >= 3 && name.startsWith(lower));
    if (weekday >= 0) { date = day((weekday - now.getDay() + 7) % 7); continue; }
    const clock = /^(\d{1,2})(?::(\d{2}))?(am|pm)?$/.exec(lower);
    if (clock && (clock[2] || clock[3])) {
      let hours = Number(clock[1]) % (clock[3] ? 12 : 24);
      if (clock[3] === "pm") hours += 12;
      const minutes = Number(clock[2] ?? 0);
      if (hours < 24 && minutes < 60) { time = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`; continue; }
    }
    const slash = /^(\d{1,2})\/(\d{1,2})$/.exec(lower);
    if (slash) { date = futureDate(now, Number(slash[2]) - 1, Number(slash[1])); continue; }
    const month = lower.length <= 10 ? monthOf(lower) : -1;
    if (/^\d{1,2}$/.test(lower) && i + 1 < words.length) {
      const next = monthOf(words[i + 1]);
      if (next >= 0) { date = futureDate(now, next, Number(lower)); i++; continue; }
    }
    if (month >= 0 && i + 1 < words.length && /^\d{1,2}$/.test(words[i + 1])) {
      date = futureDate(now, month, Number(words[i + 1])); i++; continue;
    }
    kept.push(word);
  }
  const due = date ? `${dateField(date)}T${time ?? "23:59"}` : time ? `${dateField(now)}T${time}` : null;
  return { title: kept.join(" "), course, due };
}

/** The next date with that month and day, this year or next. */
function futureDate(now: Date, month: number, day: number): Date {
  const thisYear = new Date(now.getFullYear(), month, day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return thisYear < today ? new Date(now.getFullYear() + 1, month, day) : thisYear;
}
