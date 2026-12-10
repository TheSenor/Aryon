export type Item = {
  id: string;
  title: string;
  course: string;
  /**
   * When it's due: an exact moment ("2026-12-04T17:00:00.000Z"), or a local
   * time without a zone ("2026-12-04T23:59") for dates that mean the same day
   * everywhere. `new Date(due)` reads both in the student's own time zone.
   */
  due: string;
  allDay: boolean;
  source: "canvas" | "manual";
  url: string | null;
  done: boolean;
  brief?: string;
  instructions?: string;
  submissionRequirements?: string;
  isExam?: boolean;
  /** A released grade supplied by the source, including a score of zero. */
  grade?: string;
};

export type ImportedItem = Omit<Item, "source" | "done"> & { completed?: boolean };

const clean = (text: string) => text.trim().replace(/\s+/g, " ").toLowerCase();

const sameItemKey = (item: ImportedItem) =>
  JSON.stringify([clean(item.title), clean(item.course), dueTime(item)]);

export const dueTime = (item: Pick<Item, "due">) => new Date(item.due).getTime();

/** Merges items with the same title, course and due date, then sorts by due date. */
export function tidy(items: Item[]): Item[] {
  const unique = new Map<string, Item>();
  for (const item of items) {
    const key = sameItemKey(item);
    const first = unique.get(key);
    unique.set(key, first ? { ...first, done: first.done || item.done } : item);
  }
  return [...unique.values()].sort((a, b) => dueTime(a) - dueTime(b) || a.title.localeCompare(b.title));
}

/** Replaces the Canvas items, keeping manual tasks and what was already marked done. */
export function mergeImport(existing: Item[], imported: ImportedItem[]): Item[] {
  const done = new Set(existing.filter((item) => item.done).flatMap((item) => [item.id, sameItemKey(item)]));
  const canvas = imported.map((item): Item => ({
    ...item,
    source: "canvas",
    done: item.completed === true || done.has(item.id) || done.has(sameItemKey(item)),
  }));
  return tidy([...canvas, ...existing.filter((item) => item.source === "manual")]);
}
