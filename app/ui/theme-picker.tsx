"use client";

import { useEffect, useState } from "react";
import { themePreference, themeStorageKey } from "../../lib/theme.ts";
import type { ThemePreference } from "../../lib/theme.ts";

export function ThemePicker() {
  const [theme, setTheme] = useState<ThemePreference>("system");

  function applyPreference(value: string | null) {
    const next = themePreference(value);
    document.documentElement.dataset.theme = next;
    setTheme(next);
    return next;
  }

  useEffect(() => {
    function restore() {
      try {
        applyPreference(localStorage.getItem(themeStorageKey));
      } catch {
        // Keep the current appearance when the browser restricts storage.
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key === themeStorageKey || event.key === null) restore();
    }

    restore();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function choose(value: string) {
    const next = applyPreference(value);
    try {
      if (next === "system") localStorage.removeItem(themeStorageKey);
      else localStorage.setItem(themeStorageKey, next);
    } catch {
      // The selection still works for the rest of this visit.
    }
  }

  return (
    <header className="theme-bar">
      {theme !== "dark" && (
        <meta name="theme-color" content="#eff5f7" media={theme === "system" ? "(prefers-color-scheme: light)" : undefined} />
      )}
      {theme !== "light" && (
        <meta name="theme-color" content="#172b3b" media={theme === "system" ? "(prefers-color-scheme: dark)" : undefined} />
      )}
      <label className="theme-picker">
        <span id="theme-label">Theme</span>
        <select aria-labelledby="theme-label" value={theme} onChange={(event) => choose(event.currentTarget.value)}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    </header>
  );
}
