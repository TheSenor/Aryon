import type { CourseGrade, ImportedItem } from "./items.ts";

/**
 * T-03: reads a student's own deadlines and grades from the Canvas API.
 * GET requests only. The token is used on the server and never leaves it.
 */

export type CanvasData = { items: ImportedItem[]; grades: CourseGrade[] };

/** A problem to explain to the student, in words they can act on. */
export class CanvasError extends Error {}

type Course = { id: string; name: string };
type Submission = { workflow_state?: string; submitted_at?: string | null; score?: number | null; posted_at?: string | null; excused?: boolean };
type Assignment = {
  id: string;
  name: string;
  due_at: string | null;
  html_url?: string;
  points_possible?: number | null;
  description?: string | null;
  allowed_extensions?: string[];
  is_quiz_assignment?: boolean;
  submission_types?: string[];
  submission?: Submission;
};
type Enrollment = { course_id: string; grades?: { current_score?: number | null } };

const MAX_PAGES = 10;
/** How far back a course must have had work due to count as current. */
export const RECENT = 120 * 24 * 3_600_000;

/** Calls Canvas and follows its "next" page links. */
async function getAll<T>(baseUrl: string, token: string, path: string, fetcher: typeof fetch): Promise<T[]> {
  const rows: T[] = [];
  let url: string | null = baseUrl + path;
  for (let page = 0; url && page < MAX_PAGES; page++) {
    let response: Response;
    try {
      response = await fetcher(url, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json+canvas-string-ids" },
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      throw new CanvasError("Canvas didn’t respond. Try again in a minute.");
    }
    if (response.status === 401) throw new CanvasError("Canvas didn’t accept the access token. It may have expired.");
    if (!response.ok) throw new CanvasError("Canvas couldn’t share that data right now. Nothing was imported.");
    rows.push(...((await response.json()) as T[]));
    url = nextPage(response.headers.get("link"), baseUrl);
  }
  return rows;
}

/** Canvas puts the next page in the Link header. Only pages on the same school address are followed. */
export function nextPage(link: string | null, baseUrl: string): string | null {
  const match = link?.split(",").map((part) => /<([^>]+)>;\s*rel="next"/.exec(part)).find(Boolean);
  const url = match && URL.parse(match[1]);
  return url && url.origin === baseUrl ? url.href : null;
}

/** Quizzes are how Canvas marks tests; New Quizzes come as quiz assignments too. */
const isQuiz = (a: Assignment) => !!a.is_quiz_assignment || !!a.submission_types?.includes("online_quiz");

const submissionLabels: Record<string, string> = {
  online_upload: "File upload", online_text_entry: "Text entry", online_url: "Website link",
  media_recording: "Media recording", online_quiz: "Canvas quiz", external_tool: "External tool",
  discussion_topic: "Discussion reply", on_paper: "On paper", student_annotation: "Student annotation",
  none: "No submission required", not_graded: "No graded submission",
};

function requirements(assignment: Assignment) {
  const methods = (assignment.submission_types ?? []).map(type => submissionLabels[type] ?? type.replaceAll("_", " "));
  const extensions = (assignment.allowed_extensions ?? []).filter(Boolean).map(extension => extension.toUpperCase());
  return [methods.join(" or "), extensions.length ? "Accepted files: " + extensions.join(", ") : ""].filter(Boolean).join(". ");
}

const SUBMITTED = new Set(["submitted", "graded", "pending_review"]);

export function toItem(a: Assignment, course: string): ImportedItem | null {
  if (!a.due_at) return null;
  const s = a.submission;
  const submissionRequirements = requirements(a);
  return {
    // Same id as the calendar feed, so done status carries over between the two.
    id: `event-assignment-${a.id}`,
    title: a.name.trim() || "Untitled",
    course,
    due: new Date(a.due_at).toISOString(),
    allDay: false,
    url: a.html_url ?? null,
    ...(isQuiz(a) && { kind: "exam" as const }),
    ...(a.description?.trim() && { descriptionHtml: a.description }),
    ...(submissionRequirements && { submissionRequirements }),
    submitted: !!s && (SUBMITTED.has(s.workflow_state ?? "") || !!s.submitted_at || !!s.excused),
    // Canvas only sends a score once the teacher has released it.
    ...(typeof s?.score === "number" && s.posted_at !== null && { grade: { score: s.score, outOf: a.points_possible ?? null } }),
  };
}

export async function fetchCanvas(baseUrl: string, token: string, fetcher: typeof fetch = fetch, now = Date.now()): Promise<CanvasData> {
  const courses = (await getAll<Course>(baseUrl, token, "/api/v1/courses?enrollment_state=active&per_page=100", fetcher))
    .filter((course) => course.name);
  const enrollments = await getAll<Enrollment>(baseUrl, token, "/api/v1/users/self/enrollments?type[]=StudentEnrollment&state[]=active&per_page=100", fetcher);
  const scores = new Map(enrollments.map((e) => [String(e.course_id), e.grades?.current_score ?? null]));

  // A few courses at a time: quick, and well inside Canvas's request budget.
  const perCourse: ImportedItem[][] = [];
  for (let i = 0; i < courses.length; i += 6) {
    perCourse.push(...await Promise.all(courses.slice(i, i + 6).map(async (course) => {
      const path = `/api/v1/courses/${encodeURIComponent(course.id)}/assignments?include[]=submission&per_page=100`;
      return (await getAll<Assignment>(baseUrl, token, path, fetcher))
        .map((assignment) => toItem(assignment, course.name.trim()))
        .filter((item) => item !== null);
    })));
  }
  // "Active" in Canvas includes old terms nobody closed, so courses with
  // nothing due in the last few months are left out.
  const recent = (items: ImportedItem[]) => items.some((item) => Date.parse(item.due) >= now - RECENT);
  const kept = courses.filter((_, i) => recent(perCourse[i]));
  const items = perCourse.filter(recent).flat();
  const grades = kept.map((course) => ({ course: course.name.trim(), score: scores.get(String(course.id)) ?? null }));
  return { items, grades };
}

/**
 * The same flow without a token: the sample calendar, with the grades and
 * submissions a Canvas account would add. Used on the live demo and by anyone
 * without API access.
 */
export function simulateCanvas(items: ImportedItem[], now = Date.now()): CanvasData {
  const courses = [...new Set(items.filter((item) => item.course !== "Other").map((item) => item.course))].sort();
  const simulated = items.map((item): ImportedItem => ({
    ...item,
    ...(/\b(midterm|quiz)\b/i.test(item.title) && { kind: "exam" as const }),
    submitted: false,
  }));
  // Work handed in earlier in the term: graded in every course but the last,
  // where the teacher hasn't released the grade yet.
  courses.forEach((course, i) => {
    const due = `${new Date(now - (6 + i) * 24 * 3_600_000).toISOString().slice(0, 10)}T23:59`;
    simulated.push({
      id: `simulated-${i}`, title: "Assignment 1", course, due, allDay: false, url: null, submitted: true,
      ...(i < courses.length - 1 && { grade: { score: 17 - i, outOf: 20 } }),
    });
  });
  // One course keeps its total hidden, as some teachers do.
  const grades = courses.map((course, i) => ({ course, score: i === courses.length - 1 ? null : 92 - i * 7 }));
  return { items: simulated, grades };
}
