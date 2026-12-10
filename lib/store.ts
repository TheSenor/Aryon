"use client";

import { useSyncExternalStore } from "react";
import { prepareImportedItem } from "./assignment-details.ts";
import { extendCourseOrder } from "./course-identity.ts";
import { mergeImport, tidy } from "./items.ts";
import type { Absence } from "./absences.ts";
import type { MyGrade } from "./grades.ts";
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
};

const KEY = "aryon";
const EMPTY: State = { items: [], courseOrder: [], feed: null, updatedAt: null, grades: [], absences: {}, myGrades: [] };
const listeners = new Set<() => void>();
let current: State | null = null;

function read(): State {
  if (!current) {
    try {
      const saved: State = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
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
    if (!response.ok) return result.error;
    items = (result.items as ImportedItem[]).map(prepareImportedItem);
    grades = result.grades ?? [];
    simulated = !!result.simulated;
    notice = result.notice;
  } catch {
    return "Aryon couldn’t connect. Check your internet and try again.";
  }
  const state = read();
  write({ ...state, items: mergeImport(state.items, items), feed, updatedAt: new Date().toISOString(), grades, simulated, notice });
  return null;
}

export function setDone(id: string, done: boolean) {
  const state = read();
  write({ ...state, items: state.items.map((item) => (item.id === id ? { ...item, done } : item)) });
}

export function addTask(task: Pick<Item, "title" | "course" | "due">) {
  const state = read();
  const item: Item = { ...task, id: `manual-${Date.now()}`, allDay: false, source: "manual", url: null, done: false };
  write({ ...state, items: tidy([...state.items, item]) });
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
