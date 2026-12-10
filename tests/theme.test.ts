import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { restoreThemeScript, themePreference, themeStorageKey } from "../lib/theme.ts";

function firstPaint(getItem: (key: string) => string | null) {
  const root = { dataset: {} as { theme?: string } };
  runInNewContext(restoreThemeScript, { document: { documentElement: root }, localStorage: { getItem } });
  return root.dataset.theme;
}

test("a saved manual theme applies before hydration without reading Canvas data", () => {
  for (const saved of ["light", "dark"]) {
    assert.equal(firstPaint((key) => {
      assert.equal(key, themeStorageKey);
      return saved;
    }), saved);
  }
});

test("old, unrecognised or inaccessible preferences keep the system appearance", () => {
  for (const saved of [null, "system", "unknown"]) {
    assert.equal(themePreference(saved), "system");
    assert.equal(firstPaint(() => saved), undefined);
  }
  assert.equal(firstPaint(() => { throw new Error("Storage is blocked"); }), undefined);
});
