import assert from "node:assert/strict";
import { test } from "node:test";
import { CanvasError, fetchCanvas, nextPage, simulateCanvas } from "../lib/canvas.ts";
import { mergeImport } from "../lib/items.ts";

const BASE = "https://school.instructure.com";

/** A pretend Canvas that answers by path and remembers what was asked. */
function fakeCanvas(routes: Record<string, { body: unknown; link?: string }>, status = 200) {
  const asked: { url: string; method: string; auth: string | null }[] = [];
  const fetcher = (async (input: string | URL, init?: RequestInit) => {
    const url = String(input);
    asked.push({ url, method: init?.method ?? "GET", auth: new Headers(init?.headers).get("authorization") });
    const path = url.slice(BASE.length);
    const route = Object.entries(routes)
      .filter(([prefix]) => path.startsWith(prefix))
      .sort(([a], [b]) => b.length - a.length)[0]?.[1];
    if (!route) return new Response("[]", { status: 404 });
    return new Response(JSON.stringify(route.body), { status, headers: route.link ? { link: route.link } : {} });
  }) as typeof fetch;
  return { fetcher, asked };
}

const ROUTES = {
  "/api/v1/courses?": { body: [{ id: "7", name: "Corporate Finance " }, { id: "8", name: "" }] },
  "/api/v1/users/self/enrollments": { body: [{ course_id: "7", grades: { current_score: 84.5 } }] },
  "/api/v1/courses/7/assignments?": {
    link: `<${BASE}/api/v1/courses/7/assignments?page=2>; rel="next"`,
    body: [
      { id: "1", name: "Problem set 4", due_at: "2026-12-12T22:59:00Z", html_url: `${BASE}/courses/7/assignments/1`, points_possible: 10,
        submission: { workflow_state: "graded", submitted_at: "2026-12-01T10:00:00Z", score: 8.5 } },
      { id: "2", name: "No date yet", due_at: null },
    ],
  },
  "/api/v1/courses/7/assignments?page=2": {
    body: [{ id: "3", name: "Midterm", due_at: "2026-12-15T09:00:00Z", is_quiz_assignment: true, points_possible: 20,
      submission: { workflow_state: "unsubmitted", submitted_at: null, score: null } }],
  },
};

test("imports assignments with dates from every page, with grades and hand-in status", async () => {
  const { fetcher, asked } = fakeCanvas(ROUTES);
  const { items, grades } = await fetchCanvas(BASE, "secret", fetcher);

  assert.deepEqual(items, [
    { id: "event-assignment-1", title: "Problem set 4", course: "Corporate Finance", due: "2026-12-12T22:59:00.000Z", allDay: false,
      url: `${BASE}/courses/7/assignments/1`, submitted: true, grade: { score: 8.5, outOf: 10 } },
    { id: "event-assignment-3", title: "Midterm", course: "Corporate Finance", due: "2026-12-15T09:00:00.000Z", allDay: false,
      url: null, kind: "exam", submitted: false },
  ]);
  assert.deepEqual(grades, [{ course: "Corporate Finance", score: 84.5 }]);
  assert.ok(asked.every((call) => call.method === "GET" && call.auth === "Bearer secret"));
});

test("a hidden course total stays hidden instead of showing 0", async () => {
  const { fetcher } = fakeCanvas({ ...ROUTES, "/api/v1/users/self/enrollments": { body: [{ course_id: "7", grades: { current_score: null } }] } });
  assert.deepEqual((await fetchCanvas(BASE, "t", fetcher)).grades, [{ course: "Corporate Finance", score: null }]);
});

test("courses from old terms that Canvas still calls active are left out", async () => {
  const { fetcher } = fakeCanvas(ROUTES);
  const later = Date.parse("2027-08-01T00:00:00Z");
  assert.deepEqual(await fetchCanvas(BASE, "t", fetcher, later), { items: [], grades: [] });
});

test("an expired token gets a plain message", async () => {
  const { fetcher } = fakeCanvas(ROUTES, 401);
  await assert.rejects(fetchCanvas(BASE, "old", fetcher), (error) => error instanceof CanvasError && /expired/.test(error.message));
});

test("only follows next pages on the same school address", () => {
  assert.equal(nextPage(`<${BASE}/a?page=2>; rel="next", <${BASE}/a?page=9>; rel="last"`, BASE), `${BASE}/a?page=2`);
  assert.equal(nextPage(`<https://evil.example/a>; rel="next"`, BASE), null);
  assert.equal(nextPage(null, BASE), null);
});

test("work handed in arrives as done, and keeps what the student marked by hand", () => {
  const merged = mergeImport(
    [{ id: "event-assignment-9", title: "Essay", course: "Law", due: "2026-12-20T10:00:00Z", allDay: false, source: "canvas", url: null, done: true }],
    [
      { id: "event-assignment-1", title: "Lab", course: "Law", due: "2026-12-10T10:00:00Z", allDay: false, url: null, submitted: true },
      { id: "event-assignment-9", title: "Essay", course: "Law", due: "2026-12-20T10:00:00Z", allDay: false, url: null, submitted: false },
    ],
  );
  assert.deepEqual(merged.map((item) => [item.id, item.done, "submitted" in item]), [
    ["event-assignment-1", true, false],
    ["event-assignment-9", true, false],
  ]);
});

test("simulated data has a graded and a not-yet-released course, and quizzes marked as exams", () => {
  const now = Date.parse("2026-12-10T12:00:00Z");
  const feed = ["Marketing", "Finance"].map((course, i) => ({
    id: `f${i}`, title: i ? "Midterm quiz" : "Essay", course, due: "2026-12-12T10:00:00Z", allDay: false, url: null,
  }));
  const { items, grades } = simulateCanvas(feed, now);
  assert.deepEqual(grades, [{ course: "Finance", score: 92 }, { course: "Marketing", score: null }]);
  assert.equal(items.find((item) => item.title === "Midterm quiz")?.kind, "exam");
  const past = items.filter((item) => item.id.startsWith("simulated-"));
  assert.deepEqual(past.map((item) => [item.course, item.submitted, item.grade?.score ?? null]), [["Finance", true, 17], ["Marketing", true, null]]);
  assert.ok(past.every((item) => Date.parse(item.due) < now));
});
