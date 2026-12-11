"use client";

import { useSyncExternalStore } from "react";
import { prepareImportedItem } from "./assignment-details.ts";
import { extendCourseOrder } from "./course-identity.ts";
import { mergeImport, tidy } from "./items.ts";
import { DEFAULT_RULES } from "./absences.ts";
import { translateProblem } from "./i18n.ts";
import type { Absence, AbsenceRules } from "./absences.ts";
import type { FocusSession } from "./alerts.ts";
import type { MyGrade } from "./grades.ts";
import type { Plan, Plans, Step } from "./planner.ts";
import type { CourseGrade, ImportedItem, Item } from "./items.ts";

/** Everything Aryon saves. This module is the only place that knows where. */
export type State = {
  items: Item[];
  courseOrder: string[];
  /** The Canvas feed link, "sample", "canvas-api", or null before the first import. */
  feed: string | null;
  updatedAt: string | null;
  /** Course scores from the Canvas API (US-54); empty for a calendar link. */
  grades: CourseGrade[];
  /** True when "canvas-api" ran on simulated data because no token was available. */
  simulated?: boolean;
  /** Why the data is simulated, in words for the student. */
  notice?: string;
  /** Hours per week and hours missed, by course name (US-45). */
  absences: Record<string, Absence>;
  /** Grades the student typed in (US-44). */
  myGrades: MyGrade[];
  /** The student's own plan per item id: planned day and steps. Never touched by an import. */
  plans: Plans;
  /** Focus Mode sessions. */
  sessions: FocusSession[];
  /** Ids already sent a browser reminder, so each deadline gets one. */
  reminded: string[];
  prefs: Prefs;
};

export type Prefs = {
  focusMinutes: number;
  breakMinutes: number;
  /** Browser reminders 24 hours before a deadline, while Aryon is open. */
  notify: boolean;
  absence: AbsenceRules;
};

export const DEFAULT_PREFS: Prefs = { focusMinutes: 25, breakMinutes: 5, notify: false, absence: DEFAULT_RULES };

const KEY = "aryon";
const EMPTY: State = {
  items: [], courseOrder: [], feed: null, updatedAt: null, grades: [], absences: {}, myGrades: [],
  plans: {}, sessions: [], reminded: [], prefs: DEFAULT_PREFS,
};
const listeners = new Set<() => void>();
let current: State | null = null;

function read(): State {
  if (!current) {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      const saved: State = { ...EMPTY, ...parsed, prefs: { ...DEFAULT_PREFS, ...parsed.prefs } };
      current = { ...saved, courseOrder: extendCourseOrder(saved.courseOrder, [...saved.items, ...saved.grades]) };
    } catch {
      current = EMPTY;
    }
  }
  return current!;
}

function write(state: State) {
  current = { ...state, courseOrder: extendCourseOrder(state.courseOrder, [...state.items, ...state.grades]) };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage is full or blocked: keep working until the page closes.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = null;
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", fromOtherTab);
  };
}

/** Null until the browser has loaded the saved data. */
export const useStore = () => useSyncExternalStore<State | null>(subscribe, read, () => null);

/** Imports a feed link, "sample" or "canvas-api". Returns a message if it failed and changed nothing. */
export async function importFeed(feed: string): Promise<string | null> {
  let items: ImportedItem[];
  let grades: CourseGrade[];
  let simulated: boolean;
  let notice: string | undefined;
  try {
    const response = await fetch("/api/import", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ feed }),
    });
    const result = await response.json();
    if (!response.ok) return translateProblem(result.error);
    items = (result.items as ImportedItem[]).map(prepareImportedItem);
    grades = result.grades ?? [];
    simulated = !!result.simulated;
    notice = result.notice;
  } catch {
    return translateProblem("Aryon couldn’t connect. Check your internet and try again.");
  }
  const state = read();
  write({ ...state, items: mergeImport(state.items, items), feed, updatedAt: new Date().toISOString(), grades, simulated, notice });
  return null;
}

export function setDone(id: string, done: boolean) {
  const state = read();
  write({ ...state, items: state.items.map((item) => (item.id === id ? { ...item, done } : item)) });
}

/** Adds a task the student typed. Returns its id. */
export function addTask(task: Pick<Item, "title" | "course" | "due">): string {
  const state = read();
  const item: Item = { ...task, id: `manual-${Date.now()}`, allDay: false, source: "manual", url: null, done: false };
  write({ ...state, items: tidy([...state.items, item]) });
  return item.id;
}

export function setAbsence(course: string, absence: Absence) {
  const state = read();
  write({ ...state, absences: { ...state.absences, [course]: absence } });
}

export function addMyGrade(grade: Omit<MyGrade, "id">) {
  const state = read();
  write({ ...state, myGrades: [...state.myGrades, { ...grade, id: `grade-${Date.now()}` }] });
}

export function removeMyGrade(id: string) {
  const state = read();
  write({ ...state, myGrades: state.myGrades.filter((grade) => grade.id !== id) });
}

/** US-27: change a task the student added by hand. Canvas items are read-only. */
export function editTask(id: string, task: Pick<Item, "title" | "course" | "due">) {
  const state = read();
  write({ ...state, items: tidy(state.items.map((item) => (item.id === id && item.source === "manual" ? { ...item, ...task } : item))) });
}

/** Change what kind of work a task is: exam, presentation, project or assignment. */
export function setType(id: string, type: NonNullable<Item["type"]>) {
  const state = read();
  write({ ...state, items: state.items.map((item) => (item.id === id ? { ...item, type } : item)) });
}

/** US-27: delete a task the student added by hand, with its plan. */
export function deleteTask(id: string) {
  const state = read();
  const { [id]: _removed, ...plans } = state.plans;
  write({ ...state, items: state.items.filter((item) => !(item.id === id && item.source === "manual")), plans });
}

function updatePlan(id: string, change: (plan: Plan) => Plan) {
  const state = read();
  write({ ...state, plans: { ...state.plans, [id]: change(state.plans[id] ?? {}) } });
}

/** Plan the day to work on an item (Week drag and drop), or clear it with null. */
export function planDay(id: string, day: string | null) {
  updatePlan(id, ({ day: _old, ...plan }) => (day ? { ...plan, day } : plan));
}

/** US-56: break work into steps, each with an optional day. */
export function addStep(id: string, title: string, day?: string) {
  const step: Step = { id: `step-${Date.now()}-${Math.round(Math.random() * 1e4)}`, title, done: false, ...(day && { day }) };
  updatePlan(id, (plan) => ({ ...plan, steps: [...(plan.steps ?? []), step] }));
}

export function addSteps(id: string, steps: { title: string; day?: string }[]) {
  const stamp = Date.now();
  updatePlan(id, (plan) => ({
    ...plan,
    steps: [...(plan.steps ?? []), ...steps.map((step, i): Step => ({ id: `step-${stamp}-${i}`, title: step.title, done: false, ...(step.day && { day: step.day }) }))],
  }));
}

/** The student's own notes on a task. Empty notes are dropped, so the plan stays small. */
export function setNotes(id: string, notes: string) {
  updatePlan(id, ({ notes: _old, ...plan }) => (notes.trim() ? { ...plan, notes } : plan));
}

export function toggleStep(id: string, stepId: string) {
  updatePlan(id, (plan) => ({ ...plan, steps: (plan.steps ?? []).map((step) => (step.id === stepId ? { ...step, done: !step.done } : step)) }));
}

export function removeStep(id: string, stepId: string) {
  updatePlan(id, (plan) => ({ ...plan, steps: (plan.steps ?? []).filter((step) => step.id !== stepId) }));
}

export function logSession(itemId: string | null, minutes: number, start: Date) {
  if (minutes < 1) return;
  const state = read();
  write({ ...state, sessions: [...state.sessions, { id: `focus-${start.getTime()}`, itemId, start: start.toISOString(), minutes: Math.round(minutes) }] });
}

export function markReminded(ids: string[]) {
  if (!ids.length) return;
  const state = read();
  write({ ...state, reminded: [...new Set([...state.reminded, ...ids])].slice(-500) });
}

export function setPrefs(prefs: Partial<Prefs>) {
  const state = read();
  write({ ...state, prefs: { ...state.prefs, ...prefs } });
}

/** US-07: forget everything Aryon saved on this device. */
export function resetAll() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing saved, or storage blocked: the in-memory copy is cleared below.
  }
  current = EMPTY;
  listeners.forEach((notify) => notify());
}
