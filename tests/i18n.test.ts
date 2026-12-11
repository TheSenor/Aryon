import assert from "node:assert/strict";
import test from "node:test";
import { MESSAGES, isLang, translateProblem } from "../lib/i18n.ts";
import { parseQuickAdd } from "../lib/planner.ts";

/** Every key path in a dictionary, with the kind of value it holds. */
function shape(value: unknown, path = ""): string[] {
  if (typeof value === "function") return [`${path}:fn`];
  if (Array.isArray(value)) return [`${path}:array${value.length}`];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, v]) => shape(v, path ? `${path}.${key}` : key));
  return [`${path}:${typeof value}`];
}

test("Spanish has every English message, of the same kind", () => {
  const en = shape(MESSAGES.en).filter((key) => !key.startsWith("problems."));
  const es = new Set(shape(MESSAGES.es));
  assert.deepEqual(en.filter((key) => !es.has(key)), []);
});

test("no Spanish message is left empty", () => {
  const empty: string[] = [];
  const walk = (node: unknown, path: string) => {
    if (node === "") empty.push(path);
    else if (node && typeof node === "object") for (const [key, v] of Object.entries(node)) walk(v, `${path}/${key}`);
  };
  walk(MESSAGES.es, "es");
  assert.deepEqual(empty, []);
});

test("messages with numbers read right in both languages", () => {
  assert.equal(MESSAGES.en.daysLeft(1), "Tomorrow");
  assert.equal(MESSAGES.es.daysLeft(1), "Mañana");
  assert.equal(MESSAGES.es.daysLeft(3), "En 3 días");
});

test("only known languages are accepted, and unknown server errors pass through", () => {
  assert.ok(isLang("es"));
  assert.ok(!isLang("fr"));
  assert.equal(translateProblem("Something new"), "Something new");
});

test("quick add understands Spanish dates", () => {
  const now = new Date(2026, 11, 10, 9, 0);
  assert.equal(parseQuickAdd("Leer capítulo mañana", [], now).due, "2026-12-11T23:59");
  assert.equal(parseQuickAdd("Ensayo hoy 18:00", [], now).due, "2026-12-10T18:00");
  assert.equal(parseQuickAdd("Repaso viernes", [], now).due, "2026-12-11T23:59");
  assert.equal(parseQuickAdd("Examen 14 dic", [], now).due, "2026-12-14T23:59");
  assert.equal(parseQuickAdd("Examen 14 dic", [], now).title, "Examen");
});
