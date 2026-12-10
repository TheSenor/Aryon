import assert from "node:assert/strict";
import { test } from "node:test";
import { CHECKS, checkBaseUrl, probe, shape, verdict } from "../lib/canvas-probe.ts";

test("shape keeps field names and types, never values", () => {
  const row = { name: "Marketing", score: 8.5, grades: { current_score: 91 }, tags: ["a"], due_at: null };
  assert.deepEqual(shape(row), {
    due_at: "null", grades: { current_score: "number" }, name: "string", score: "number", tags: ["string"],
  });
  assert.doesNotMatch(JSON.stringify(shape(row)), /Marketing|8\.5|91/);
});

test("statuses become plain verdicts", () => {
  assert.equal(verdict(200, false), "student token OK");
  assert.equal(verdict(401, true), "bad token");
  assert.equal(verdict(401, false), "not allowed for a student");
  assert.equal(verdict(403, false), "not allowed for a student");
  assert.equal(verdict(404, false), "switched off");
});

test("the token is only sent over https or to this computer", () => {
  assert.equal(checkBaseUrl("https://school.instructure.com/courses"), "https://school.instructure.com");
  assert.equal(checkBaseUrl("http://localhost:3000"), "http://localhost:3000");
  assert.throws(() => checkBaseUrl("http://school.instructure.com"));
  assert.throws(() => checkBaseUrl(""));
});

test("probe uses the first course for per-course checks and only sends GET", async () => {
  const seen: string[] = [];
  const fake = (async (url: string, init: RequestInit) => {
    assert.equal(init.method ?? "GET", "GET");
    seen.push(url);
    if (url.includes("/accounts")) return new Response("{}", { status: 401 });
    if (url.includes("/courses?")) return Response.json([{ id: "42", name: "Marketing" }]);
    return Response.json([{ id: "1" }]);
  }) as typeof fetch;

  const results = await probe("https://canvas.test", "secret", fake);
  assert.equal(results.length, CHECKS.length);
  assert.ok(seen.some((url) => url.includes("/courses/42/assignments")));
  assert.equal(results.at(-1)!.verdict, "not allowed for a student");
  assert.doesNotMatch(JSON.stringify(results), /secret|Marketing/);
});
