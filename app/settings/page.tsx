"use client";

import { Languages, Monitor, Moon, RefreshCw, Sun } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatDue } from "../../lib/dates.ts";
import { LANGS, setLang } from "../../lib/i18n.ts";
import { useLang, useT } from "../ui/lang.tsx";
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
  const t = useT();
  const s = t.settingsPage;
  const lang = useLang();
  const theme = useTheme();
  const { prefs } = state;
  const [confirmReset, setConfirmReset] = useState(false);
  const permission = typeof Notification === "undefined" ? "unsupported" : Notification.permission;

  async function toggleReminders(on: boolean) {
    if (!on) { setPrefs({ notify: false }); return; }
    if (typeof Notification === "undefined") { notify({ text: s.cantRemind }); return; }
    const result = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (result === "granted") setPrefs({ notify: true });
    else notify({ text: s.remindersBlocked });
  }

  const themes: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
    { value: "system", label: s.system, icon: Monitor },
    { value: "light", label: s.light, icon: Sun },
    { value: "dark", label: s.dark, icon: Moon },
  ];

  return (
    <div className="page">
      <header className="page-head"><h1>{s.title}</h1></header>
      <div className="settings">
        <div className="setting" id="language">
          <div><strong><Languages size={15} aria-hidden="true" className="setting-icon" />{s.language}</strong><p>{s.languageHint}</p></div>
          <div className="controls segmented" role="group" aria-label={s.language}>
            {LANGS.map(({ value, label }) => (
              <button key={value} type="button" lang={value} aria-pressed={lang === value} onClick={() => setLang(value)}>{label}</button>
            ))}
          </div>
        </div>

        <div className="setting">
          <div><strong>{s.appearance}</strong><p>{s.appearanceHint}</p></div>
          <div className="controls segmented" role="group" aria-label={s.theme}>
            {themes.map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" aria-pressed={theme === value} onClick={(e) => setTheme(value, e.currentTarget)}>
                <Icon size={14} aria-hidden="true" />{label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting">
          <div><strong>{s.focusSessions}</strong><p>{s.focusHint}</p></div>
          <div className="controls">
            <NumberField label={s.focusMinutes} value={prefs.focusMinutes} min={5} max={120} onChange={(n) => setPrefs({ focusMinutes: n })} />
            <span className="hint">+</span>
            <NumberField label={s.breakMinutes} value={prefs.breakMinutes} min={1} max={30} onChange={(n) => setPrefs({ breakMinutes: n })} />
            <span className="hint">{s.min}</span>
          </div>
        </div>

        <div className="setting">
          <div>
            <strong>{s.reminders}</strong>
            <p>{s.remindersHint}</p>
            {permission === "denied" && <p className="error">{s.blocked}</p>}
          </div>
          <label className="switch">
            <input type="checkbox" role="switch" checked={prefs.notify} onChange={(e) => toggleReminders(e.currentTarget.checked)} aria-label={s.reminders} />
            <span />
          </label>
        </div>

        <div className="setting">
          <div><strong>{s.absenceRule}</strong><p>{s.absenceHint}</p></div>
          <div className="controls">
            <NumberField label={s.allowedPct} value={Math.round(prefs.absence.limit * 100)} min={1} max={100} onChange={(n) => setPrefs({ absence: { ...prefs.absence, limit: n / 100 } })} />
            <span className="hint">{s.pctOf}</span>
            <NumberField label={s.termWeeks} value={prefs.absence.termWeeks} min={1} max={52} onChange={(n) => setPrefs({ absence: { ...prefs.absence, termWeeks: n } })} />
            <span className="hint">{s.weeks}</span>
          </div>
        </div>

        <div className="setting">
          <div>
            <strong>{s.canvasData}</strong>
            <p>
              {state.feed === "sample" ? s.sampleData : state.simulated ? (state.notice && lang === "en" ? state.notice : s.simulated) : s.yourLink}
              {state.updatedAt && <> {s.updated} <time>{formatDue({ due: state.updatedAt, allDay: false })}</time>.</>}
              {state.feed !== "canvas-api" && s.delay}
            </p>
          </div>
          <div className="controls">
            <button type="button" className="btn small" onClick={refresh} disabled={refreshing}><RefreshCw size={14} aria-hidden="true" />{refreshing ? s.refreshing : s.refresh}</button>
            <Link className="btn small" href="/import">{state.feed === "sample" ? s.importLink : s.anotherLink}</Link>
          </div>
        </div>

        <div className="setting" id="shortcuts">
          <div>
            <strong>{s.shortcuts}</strong>
            <dl className="shortcuts">
              <dt><kbd>Ctrl</kbd><kbd>K</kbd></dt><dd>{s.scSearch}</dd>
              <dt><kbd>N</kbd></dt><dd>{s.scNew}</dd>
              <dt><kbd>1</kbd>–<kbd>5</kbd></dt><dd>{s.scViews}</dd>
              <dt><kbd>Space</kbd></dt><dd>{s.scSpace}</dd>
              <dt><kbd>Esc</kbd></dt><dd>{s.scEsc}</dd>
            </dl>
          </div>
        </div>

        <div className="setting">
          <div><strong>{s.deleteAll}</strong><p>{s.deleteHint}</p></div>
          <div className="controls">
            {confirmReset ? (
              <>
                <button type="button" className="btn small danger confirm" onClick={() => { resetAll(); location.assign("/"); }}>{s.deleteEverything}</button>
                <button type="button" className="btn small ghost" onClick={() => setConfirmReset(false)}>{s.keepData}</button>
              </>
            ) : (
              <button type="button" className="btn small danger" onClick={() => setConfirmReset(true)}>{s.deleteAllButton}</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
