/**
 * T-01: checks which Canvas data a student's own token can read.
 * It only sends GET requests, and it never prints values: only HTTP status,
 * a verdict, how many rows came back and the shape of the first row.
 */

export type Check = {
  /** The data Aryon wants, as named in T-01. */
  data: string;
  path: string;
  /** Stories that depend on this answer. */
  for: string;
  /** Needs a course id from the courses check. */
  perCourse?: boolean;
};

export const CHECKS: Check[] = [
  { data: "Courses + course grade", path: "/api/v1/courses?enrollment_state=active&include[]=total_scores&per_page=5", for: "T-03, US-54" },
  { data: "Assignments + brief + submission status", path: "/api/v1/courses/:course/assignments?include[]=submission&per_page=5", for: "US-50, US-53, T-03", perCourse: true },
  { data: "Assignment grades", path: "/api/v1/courses/:course/students/submissions?student_ids[]=self&per_page=5", for: "US-54, US-44", perCourse: true },
  { data: "Course grades (enrolments)", path: "/api/v1/users/self/enrollments?type[]=StudentEnrollment&per_page=5", for: "US-54" },
  { data: "Quizzes (exam detection)", path: "/api/v1/courses/:course/quizzes?per_page=5", for: "US-53", perCourse: true },
  { data: "To Do list (planner)", path: "/api/v1/planner/items?per_page=5", for: "US-49" },
  { data: "Upcoming events", path: "/api/v1/users/self/upcoming_events", for: "US-53" },
  { data: "Admin area (should be refused)", path: "/api/v1/accounts", for: "Shows the admin boundary" },
];

export type Verdict = "student token OK" | "not allowed for a student" | "switched off" | "bad token" | "error";

export type Result = { data: string; for: string; status: number | null; verdict: Verdict; rows: number | null; shape: unknown };

/** Field names and types only, so no personal data or grades are ever printed. */
export function shape(value: unknown, depth = 0): unknown {
  if (value === null) return "null";
  if (Array.isArray(value)) return value.length ? [shape(value[0], depth + 1)] : [];
  if (typeof value === "object") {
    if (depth >= 2) return "object";
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape((value as Record<string, unknown>)[key], depth + 1)]));
  }
  return typeof value;
}

export function verdict(status: number, hasAuthHeader: boolean): Verdict {
  if (status >= 200 && status < 300) return "student token OK";
  // Canvas answers 401 for both; only a bad token comes with WWW-Authenticate.
  if (status === 401) return hasAuthHeader ? "bad token" : "not allowed for a student";
  if (status === 403) return "not allowed for a student";
  if (status === 404) return "switched off";
  return "error";
}

/** Only https, or http on this computer, so the token never travels in clear. */
export function checkBaseUrl(address: string | undefined): string {
  const url = URL.parse(address?.trim() ?? "");
  const local = url && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (!url || !(url.protocol === "https:" || (url.protocol === "http:" && local))) {
    throw new Error("CANVAS_BASE_URL must be your school's Canvas address, starting with https://");
  }
  return url.origin;
}

export async function probe(baseUrl: string, token: string, fetcher: typeof fetch = fetch): Promise<Result[]> {
  const get = async (path: string) => {
    const response = await fetcher(baseUrl + path, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json+canvas-string-ids" },
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const body = response.ok ? await response.json().catch(() => null) : null;
    return { status: response.status, auth: response.headers.has("www-authenticate"), body };
  };

  const results: Result[] = [];
  let course: string | null = null;
  for (const check of CHECKS) {
    if (check.perCourse && !course) {
      results.push({ data: check.data, for: check.for, status: null, verdict: "error", rows: null, shape: "no active course to test with" });
      continue;
    }
    try {
      const { status, auth, body } = await get(check.path.replace(":course", encodeURIComponent(course ?? "")));
      const rows = Array.isArray(body) ? body : null;
      if (!course && check.path.startsWith("/api/v1/courses?") && rows) {
        const first = rows.find((row) => row && typeof row === "object" && "name" in row);
        course = first ? String((first as { id: unknown }).id) : null;
      }
      results.push({ data: check.data, for: check.for, status, verdict: verdict(status, auth), rows: rows?.length ?? null, shape: shape(rows ? rows[0] : body) });
    } catch {
      results.push({ data: check.data, for: check.for, status: null, verdict: "error", rows: null, shape: "Canvas did not answer" });
    }
  }
  return results;
}
