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
  /** Set when the Canvas API says it's a quiz. Titles are checked too (lib/exams.ts). */
  kind?: "exam";
  /** The type the student picked (lib/task-types.ts). Kept when Canvas is imported again. */
  type?: "exam" | "presentation" | "project" | "assignment";
  brief?: string;
  instructions?: string;
  submissionRequirements?: string;
  /** Canvas API only, and only once the teacher has released it (US-54). */
  grade?: { score: number; outOf: number | null };
};

export type ImportedItem = Omit<Item, "source" | "done"> & {
  /** Canvas API only: the student already handed it in, so it arrives as done. */
  submitted?: boolean;
  /** Canvas rich text, converted to plain text by the importing browser before saving. */
  descriptionHtml?: string;
};

/** A course's current score in Canvas, as a percentage; null while the teacher hides it (US-54). */
export type CourseGrade = { course: string; score: number | null };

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

/**
 * Replaces the Canvas items, keeping manual tasks and what was already marked
 * done. Work Canvas says was handed in counts as done too.
 */
export function mergeImport(existing: Item[], imported: ImportedItem[]): Item[] {
  const done = new Set(existing.filter((item) => item.done).flatMap((item) => [item.id, sameItemKey(item)]));
  const types = new Map(existing.flatMap((item) => (item.type ? [[item.id, item.type], [sameItemKey(item), item.type]] as const : [])));
  const canvas = imported.map(({ submitted, ...item }): Item => {
    const type = types.get(item.id) ?? types.get(sameItemKey(item));
    return {
      ...item,
      source: "canvas",
      done: !!submitted || done.has(item.id) || done.has(sameItemKey(item)),
      ...(type && { type }),
    };
  });
  return tidy([...canvas, ...existing.filter((item) => item.source === "manual")]);
}
