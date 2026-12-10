"use client";

import { Monitor, Moon, RefreshCw, Sun } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatDue } from "../../lib/dates.ts";
import { resetAll, setPrefs } from "../../lib/store.ts";
import type { ThemePreference } from "../../lib/theme.ts";
import { useApp } from "../ui/shell.tsx";
import { setTheme, useTheme } from "../ui/theme.tsx";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function NumberField({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <input
      className="input" type="number" inputMode="numeric" aria-label={label} min={min} max={max} defaultValue={value}
      onBlur={(e) => {
        const n = Number(e.currentTarget.value);
        const next = Number.isFinite(n) && e.currentTarget.value !== "" ? clamp(Math.round(n), min, max) : value;
        e.currentTarget.value = String(next);
        if (next !== value) onChange(next);
      }}
    />
  );
}

export default function SettingsPage() {
  const { state, refresh, refreshing, notify } = useApp();
  const theme = useTheme();
  const { prefs } = state;
  const [confirmReset, setConfirmReset] = useState(false);
  const permission = typeof Notification === "undefined" ? "unsupported" : Notification.permission;

  async function toggleReminders(on: boolean) {
    if (!on) { setPrefs({ notify: false }); return; }
    if (typeof Notification === "undefined") { notify({ text: "This browser can’t show reminders." }); return; }
    const result = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (result === "granted") setPrefs({ notify: true });
    else notify({ text: "Reminders are blocked for this site in your browser settings." });
  }

  const themes: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
    { value: "system", label: "System", icon: Monitor },
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
  ];

  return (
    <div className="page">
      <header className="page-head"><h1>Settings</h1></header>
      <div className="settings">
        <div className="setting">
          <div><strong>Appearance</strong><p>System follows your device.</p></div>
          <div className="controls segmented" role="group" aria-label="Theme">
            {themes.map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" aria-pressed={theme === value} onClick={(e) => setTheme(value, e.currentTarget)}>
                <Icon size={14} aria-hidden="true" />{label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting">
          <div><strong>Focus sessions</strong><p>Minutes of focus, then minutes of break.</p></div>
          <div className="controls">
            <NumberField label="Focus minutes" value={prefs.focusMinutes} min={5} max={120} onChange={(n) => setPrefs({ focusMinutes: n })} />
            <span className="hint">+</span>
            <NumberField label="Break minutes" value={prefs.breakMinutes} min={1} max={30} onChange={(n) => setPrefs({ breakMinutes: n })} />
            <span className="hint">min</span>
          </div>
        </div>

        <div className="setting">
          <div>
            <strong>Deadline reminders</strong>
            <p>A browser notice 24 hours before each deadline, while Aryon is open in a tab. Email reminders need accounts, which come later.</p>
            {permission === "denied" && <p className="error">Blocked in your browser settings for this site.</p>}
          </div>
          <label className="switch">
            <input type="checkbox" role="switch" checked={prefs.notify} onChange={(e) => toggleReminders(e.currentTarget.checked)} aria-label="Deadline reminders" />
            <span />
          </label>
        </div>

        <div className="setting">
          <div><strong>Absence rule</strong><p>The share of a term’s class hours your university lets you miss.</p></div>
          <div className="controls">
            <NumberField label="Allowed percentage" value={Math.round(prefs.absence.limit * 100)} min={1} max={100} onChange={(n) => setPrefs({ absence: { ...prefs.absence, limit: n / 100 } })} />
            <span className="hint">% of</span>
            <NumberField label="Weeks in the term" value={prefs.absence.termWeeks} min={1} max={52} onChange={(n) => setPrefs({ absence: { ...prefs.absence, termWeeks: n } })} />
            <span className="hint">weeks</span>
          </div>
        </div>

        <div className="setting">
          <div>
            <strong>Canvas data</strong>
            <p>
              {state.feed === "sample" ? "You’re looking at sample data." : state.simulated ? state.notice ?? "Simulated Canvas data." : "Your Canvas calendar link."}
              {state.updatedAt && <> Updated <time>{formatDue({ due: state.updatedAt, allDay: false })}</time>.</>}
              {state.feed !== "canvas-api" && " Changes in Canvas can take up to 24 hours to reach a calendar link."}
            </p>
          </div>
          <div className="controls">
            <button type="button" className="btn small" onClick={refresh} disabled={refreshing}><RefreshCw size={14} aria-hidden="true" />{refreshing ? "Refreshing…" : "Refresh"}</button>
            <Link className="btn small" href="/import">{state.feed === "sample" ? "Import your link" : "Use another link"}</Link>
          </div>
        </div>

        <div className="setting" id="shortcuts">
          <div>
            <strong>Keyboard shortcuts</strong>
            <dl className="shortcuts">
              <dt><kbd>Ctrl</kbd><kbd>K</kbd></dt><dd>Search and commands</dd>
              <dt><kbd>N</kbd></dt><dd>New task, in plain words</dd>
              <dt><kbd>1</kbd>–<kbd>5</kbd></dt><dd>Today, Week, Focus, Courses, Settings</dd>
              <dt><kbd>Space</kbd></dt><dd>Start or pause the focus timer</dd>
              <dt><kbd>Esc</kbd></dt><dd>Close a panel, or leave focus</dd>
            </dl>
          </div>
        </div>

        <div className="setting">
          <div><strong>Delete all data</strong><p>Removes your tasks, plans, grades and settings from this browser. Canvas is not touched. This can’t be undone.</p></div>
          <div className="controls">
            {confirmReset ? (
              <>
                <button type="button" className="btn small danger confirm" onClick={() => { resetAll(); location.assign("/"); }}>Delete everything</button>
                <button type="button" className="btn small ghost" onClick={() => setConfirmReset(false)}>Keep my data</button>
              </>
            ) : (
              <button type="button" className="btn small danger" onClick={() => setConfirmReset(true)}>Delete all data…</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
