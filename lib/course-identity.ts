/**
 * Line icons for courses (Lucide names), drawn in the course hue. No emoji:
 * the icon set keeps one stroke and weight with the rest of the interface.
 */
export const COURSE_ICONS = [
  "book-open", "compass", "leaf", "microscope", "palette", "puzzle", "ruler", "music",
  "globe", "dna", "landmark", "telescope", "map", "feather", "lightbulb", "calculator",
] as const;
export type CourseIcon = (typeof COURSE_ICONS)[number];

const hues = [208, 155, 275, 48, 185, 325, 95, 235];

/** Keep earlier assignments when a course is added, completed or re-imported. */
export function extendCourseOrder(previous: string[], items: { course: string }[]): string[] {
  const known = new Set(previous);
  const added = new Set(items.map(item => item.course).filter(course => !known.has(course)));
  return added.size ? [...previous, ...[...added].sort()] : previous;
}

/**
 * A course's colour and icon, from its place in the student's course order.
 * Icons and hues cycle on different lengths, and later hues step by the golden
 * angle, so every course keeps its own (icon, hue) pair.
 */
export function courseIdentity(index: number): { icon: CourseIcon; hue: number } {
  const cycle = Math.floor(index / hues.length);
  return {
    icon: COURSE_ICONS[index % COURSE_ICONS.length],
    hue: (hues[index % hues.length] + cycle * 137.507764) % 360,
  };
}
