const symbols = ["📘", "🧭", "🌿", "🔬", "🎨", "🧩", "📐", "🎼", "🌐", "🧬", "🏛️", "🔭", "🗺️", "🪶", "💡", "🧮"];
const hues = [208, 155, 275, 48, 185, 325, 95, 235];

/** Keep earlier assignments when a course is added, completed or re-imported. */
export function extendCourseOrder(previous: string[], items: { course: string }[]): string[] {
  const known = new Set(previous);
  const added = new Set(items.map(item => item.course).filter(course => !known.has(course)));
  return added.size ? [...previous, ...[...added].sort()] : previous;
}

export function courseIdentity(index: number) {
  // Bijective base encoding gives larger timetables their own symbol combinations.
  let number = index + 1;
  let emoji = "";
  while (number > 0) {
    number -= 1;
    emoji = symbols[number % symbols.length] + emoji;
    number = Math.floor(number / symbols.length);
  }
  const cycle = Math.floor(index / hues.length);
  return { emoji, hue: (hues[index % hues.length] + cycle * 137.507764) % 360 };
}
