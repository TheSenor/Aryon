"use client";

import { useSyncExternalStore } from "react";
import { themePreference, themeStorageKey } from "../../lib/theme.ts";
import type { ThemePreference } from "../../lib/theme.ts";

const EVENT = "aryon-theme";

function read(): ThemePreference {
  try {
    return themePreference(localStorage.getItem(themeStorageKey));
  } catch {
    return "system";
  }
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === themeStorageKey || event.key === null) {
      document.documentElement.dataset.theme = read();
      notify();
    }
  };
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", onStorage);
  };
}

export const useTheme = () => useSyncExternalStore(subscribe, read, () => "system" as ThemePreference);

const isDark = (theme: ThemePreference) =>
  theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

function apply(theme: ThemePreference) {
  document.documentElement.dataset.theme = theme;
  try {
    if (theme === "system") localStorage.removeItem(themeStorageKey);
    else localStorage.setItem(themeStorageKey, theme);
  } catch {
    // The choice still holds for this visit.
  }
  window.dispatchEvent(new Event(EVENT));
}

/**
 * Magic UI "Animated Theme Toggler": the new theme opens as a circle from the
 * control that was pressed (View Transitions API). Falls back to an instant
 * switch where the browser lacks it or the student prefers less motion.
 */
export function setTheme(theme: ThemePreference, from?: HTMLElement | null) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const changesLook = isDark(theme) !== isDark(read());
  if (!document.startViewTransition || reduce || !changesLook || !from) {
    apply(theme);
    return;
  }
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(() => apply(theme));
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  }).catch(() => {});
}

export const nextTheme = (theme: ThemePreference): ThemePreference =>
  isDark(theme) ? "light" : "dark";

/** Browser chrome colour follows the room. */
export function ThemeColor() {
  const theme = useTheme();
  return (
    <>
      {theme !== "dark" && <meta name="theme-color" content="#f1f6f4" media={theme === "system" ? "(prefers-color-scheme: light)" : undefined} />}
      {theme !== "light" && <meta name="theme-color" content="#10201e" media={theme === "system" ? "(prefers-color-scheme: dark)" : undefined} />}
    </>
  );
}
