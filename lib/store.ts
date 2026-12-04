"use client";

import { useSyncExternalStore } from "react";
import { mergeImport, tidy } from "./items.ts";
import type { ImportedItem, Item } from "./items.ts";

/** Everything Aryon saves. This module is the only place that knows where. */
export type State = {
  items: Item[];
  /** The Canvas feed link, "sample", or null before the first import. */
  feed: string | null;
  updatedAt: string | null;
};

const KEY = "aryon";
const EMPTY: State = { items: [], feed: null, updatedAt: null };
const listeners = new Set<() => void>();
let current: State | null = null;

function read(): State {
  if (!current) {
    try {
      current = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
    } catch {
      current = EMPTY;
    }
  }
  return current!;
}

function write(state: State) {
  current = state;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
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
  try {
    const response = await fetch("/api/import", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ feed }),
    });
    const result = await response.json();
    if (!response.ok) return result.error;
    items = result.items;
  } catch {
    return "Aryon couldn’t connect. Check your internet and try again.";
  }
  write({ items: mergeImport(read().items, items), feed, updatedAt: new Date().toISOString() });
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
