/**
 * US-45: a university lets a student miss part of a course's hours over a
 * term. The defaults (20% of a 15 week term) come from ESIC, the first school
 * Aryon was tested at; students elsewhere can change both in Settings.
 * The student enters the course's hours per week and the hours missed so far
 * (their university portal shows them; Canvas has no attendance data).
 */
export const TERM_WEEKS = 15;
export const ABSENCE_LIMIT = 0.2;

/** The term length and the share of hours a student may miss. */
export type AbsenceRules = { termWeeks: number; limit: number };
export const DEFAULT_RULES: AbsenceRules = { termWeeks: TERM_WEEKS, limit: ABSENCE_LIMIT };

export type Absence = { hoursPerWeek: number; missed: number };

export type AbsenceSummary = {
  /** Hours of class in the whole term. */
  total: number;
  /** Hours the student may miss. */
  allowed: number;
  /** Hours still free to miss; 0 once over the limit. */
  left: number;
  /** Hours missed as a share of the term, 0 to 100, as university portals show it. */
  usedPercent: number;
  status: "ok" | "close" | "over";
};

const round = (n: number, places = 1) => Math.round(n * 10 ** places) / 10 ** places;

export function absenceSummary({ hoursPerWeek, missed }: Absence, rules: AbsenceRules = DEFAULT_RULES): AbsenceSummary {
  const total = hoursPerWeek * rules.termWeeks;
  const allowed = total * rules.limit;
  const left = Math.max(0, allowed - missed);
  // "Close" once three quarters of the allowance is used.
  const status = missed > allowed ? "over" : missed >= allowed * 0.75 ? "close" : "ok";
  return { total: round(total), allowed: round(allowed), left: round(left), usedPercent: total ? round((missed / total) * 100) : 0, status };
}

/** "12 h", "2.5 h": hours as a university portal writes them, without trailing zeros. */
export const formatHours = (hours: number) => `${round(hours)} h`;

/** Reads a number typed with a comma or a dot ("2,5" or "2.5"). Null if it isn't a number of 0 or more. */
export function readHours(text: string): number | null {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() && Number.isFinite(value) && value >= 0 ? value : null;
}
