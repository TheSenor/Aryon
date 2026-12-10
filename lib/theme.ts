export type ThemePreference = "system" | "light" | "dark";

export const themeStorageKey = "aryon-theme";

export function themePreference(value: string | null): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

// Apply a returning student's choice before the first paint, even on a deep link.
export const restoreThemeScript = `try {
  const theme = localStorage.getItem(${JSON.stringify(themeStorageKey)});
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {}`;
