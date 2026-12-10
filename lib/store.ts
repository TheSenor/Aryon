"use client";

import { useSyncExternalStore } from "react";
import { extendCourseOrder } from "./course-identity.ts";
import { mergeImport, tidy } from "./items.ts";
import type { ImportedItem, Item } from "./items.ts";

/** The academic data Aryon saves on this device. */
export type State = {
  items: Item[];
  courseOrder: string[];
  courseGrades: { course: string; grade: string }[];
  /** The Canvas feed link, "sample", or null before the first import. */
  feed: string | null;
  updatedAt: string | null;
};

const KEY = "aryon";
const EMPTY: State = { items: [], courseOrder: [], courseGrades: [], feed: null, updatedAt: null };
const listeners = new Set<() => void>();
let current: State | null = null;

function read(): State {
  if (!current) {
    try {
      const saved: State = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
      current = { ...saved, courseOrder: extendCourseOrder(saved.courseOrder, saved.items) };
    } catch {
      current = EMPTY;
    }
  }
  return current!;
}

function write(state: State) {
  current = { ...state, courseOrder: extendCourseOrder(state.courseOrder, state.items) };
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

/** Imports a feed link or "sample". Returns a message if it failed and changed nothing. */
export async function importFeed(feed: string): Promise<string | null> {
  let items: ImportedItem[];
  let courseGrades: State["courseGrades"];
  try {
    const response = await fetch("/api/import", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ feed }),
    });
    const result = await response.json();
    if (!response.ok) return result.error;
    items = result.items;
    courseGrades = result.courseGrades ?? [];
  } catch {
    return "Aryon couldn’t connect. Check your internet and try again.";
  }
  const state = read();
  write({ ...state, items: mergeImport(state.items, items), courseGrades, feed, updatedAt: new Date().toISOString() });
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
