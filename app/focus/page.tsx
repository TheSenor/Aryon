"use client";

import { Pause, Play, RotateCcw, SkipForward, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { focusMinutesFor, focusMinutesOn } from "../../lib/alerts.ts";
import { useT } from "../ui/lang.tsx";
import { logSession, toggleStep } from "../../lib/store.ts";
import { NumberTicker, TimerRing } from "../ui/fx.tsx";
import { useApp } from "../ui/shell.tsx";
import { Check, CourseTag, Slip } from "../ui/task.tsx";

type Phase = "focus" | "break";
const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export default function FocusPage() {
  return <Suspense><Focus /></Suspense>;
}

/**
 * Focus Mode: one task under the lamp, everything else out of the room.
 * Space starts and pauses, Esc leaves. Finished focus time is logged to the task.
 */
function Focus() {
  const { state, now, ranked, complete } = useApp();
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();
  const [itemId, setItemId] = useState<string | null>(() => params.get("item") ?? ranked[0]?.item.id ?? null);
  const item = state.items.find((i) => i.id === itemId) ?? null;
  const lengths = { focus: state.prefs.focusMinutes * 60, break: state.prefs.breakMinutes * 60 };

  const [phase, setPhase] = useState<Phase>("focus");
  const [left, setLeft] = useState(lengths.focus);
  const [running, setRunning] = useState(false);
  const endsAt = useRef(0);
  const startedAt = useRef<Date | null>(null);
  const [cleared, setCleared] = useState(false);

  const logElapsed = useCallback(() => {
    if (phase !== "focus" || !startedAt.current) return;
    const minutes = (lengths.focus - left) / 60;
    if (minutes >= 1) logSession(itemId, minutes, startedAt.current);
    startedAt.current = null;
  }, [phase, left, lengths.focus, itemId]);

  const toggle = useCallback(() => {
    setRunning((on) => {
      if (!on) {
        endsAt.current = Date.now() + left * 1000;
        if (phase === "focus" && !startedAt.current) startedAt.current = new Date();
      }
      return !on;
    });
  }, [left, phase]);

  const leave = useCallback(() => {
    logElapsed();
    router.push("/");
  }, [logElapsed, router]);

  // Wall-clock timer: stays right even when the tab sleeps.
  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => {
      const remaining = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining > 0) return;
      setRunning(false);
      if (phase === "focus") {
        if (startedAt.current) logSession(itemId, lengths.focus / 60, startedAt.current);
        startedAt.current = null;
        if (typeof Notification !== "undefined" && Notification.permission === "granted") new Notification(t.focus.sessionDone, { body: t.focus.breakTime });
        setPhase("break");
        setLeft(lengths.break);
      } else {
        setPhase("focus");
        setLeft(lengths.focus);
      }
    }, 250);
    return () => clearInterval(tick);
  }, [running, phase, itemId, lengths.focus, lengths.break, t]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement && ["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(event.target.tagName) && event.key === " ") return;
      if (event.key === " ") { event.preventDefault(); toggle(); }
      if (event.key === "Escape" && !document.querySelector("[cmdk-dialog], .panel")) leave();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, leave]);

  useEffect(() => {
    document.title = running ? `${clock(left)} · ${phase === "focus" ? t.focus.focus : t.focus.break} · Aryon` : "Aryon";
    return () => { document.title = "Aryon"; };
  }, [left, running, phase, t]);

  function reset() {
    logElapsed();
    setRunning(false);
    setPhase("focus");
    setLeft(lengths.focus);
  }

  function skip() {
    logElapsed();
    setRunning(false);
    const next = phase === "focus" ? "break" : "focus";
    setPhase(next);
    setLeft(lengths[next]);
  }

  function finishTask(from: HTMLElement) {
    if (!item) return;
    logElapsed();
    setRunning(false);
    complete(item, from);
    setCleared(true);
  }

  const total = lengths[phase];
  const steps = item ? state.plans[item.id]?.steps ?? [] : [];
  const today = focusMinutesOn(state.sessions, now);
  const onTask = item ? focusMinutesFor(state.sessions, item.id) : 0;

  return (
    <div className="focus-room">
      <div className="focus-top">
        <span className="phase">{phase === "focus" ? t.focus.focus : t.focus.break} · {Math.round(total / 60)} min</span>
        <button type="button" className="btn ghost" onClick={leave}><X size={16} aria-hidden="true" />{t.focus.leave} <kbd>Esc</kbd></button>
      </div>

      <div className="focus-center">
        <div className="focus-task">
          {cleared && item ? (
            <>
              <h1>{t.focus.clear}</h1>
              <p style={{ color: "var(--quiet)" }}>{t.focus.isDone(item.title)}</p>
              <button type="button" className="btn" onClick={() => { setCleared(false); setItemId(ranked.find((r) => r.item.id !== item.id)?.item.id ?? null); }}>
                {t.focus.nextTask}
              </button>
            </>
          ) : item ? (
            <>
              <h1>{item.title}</h1>
              <div className="desk-meta" style={{ justifyContent: "center" }}><CourseTag course={item.course} /><Slip item={item} /></div>
            </>
          ) : (
            <h1>{t.focus.nothing}</h1>
          )}
          <label className="visually-hidden" htmlFor="focus-item">{t.focus.taskToFocus}</label>
          <select id="focus-item" className="input" value={itemId ?? ""} onChange={(e) => { logElapsed(); setCleared(false); setItemId(e.currentTarget.value || null); }}>
            <option value="">{t.focus.noTask}</option>
            {ranked.map(({ item: option }) => <option key={option.id} value={option.id}>{option.title}</option>)}
          </select>
        </div>

        <TimerRing progress={1 - left / total} phase={phase}>
          <p className="clock" role="timer" aria-live="off">{clock(left)}</p>
          <p className="of">{running ? (phase === "focus" ? t.focus.focusing : t.focus.onBreak) : t.focus.paused}</p>
        </TimerRing>

        <div className="focus-controls">
          <button type="button" className="btn icon" onClick={reset} aria-label={t.focus.reset}><RotateCcw size={16} /></button>
          <button type="button" className="btn primary" onClick={toggle}>
            {running ? <><Pause size={16} aria-hidden="true" />{t.focus.pause}</> : <><Play size={16} aria-hidden="true" />{left < total ? t.focus.resume : t.focus.start}</>}
            <kbd style={{ marginLeft: "0.25rem", background: "transparent", color: "inherit", borderColor: "currentColor", opacity: 0.6 }}>Space</kbd>
          </button>
          <button type="button" className="btn icon" onClick={skip} aria-label={phase === "focus" ? t.focus.skipToBreak : t.focus.skipBreak}><SkipForward size={16} /></button>
        </div>

        {item && !cleared && (
          <div className="focus-steps">
            {steps.length > 0 && (
              <ul className="steps" aria-label={t.focus.steps}>
                {steps.map((step) => (
                  <li key={step.id} className="step" data-done={step.done} style={{ gridTemplateColumns: "auto 1fr" }}>
                    <Check done={step.done} label={step.title} onToggle={() => toggleStep(item.id, step.id)} />
                    <span className="stitle">{step.title}</span>
                  </li>
                ))}
              </ul>
            )}
            <div style={{ display: "flex", justifyContent: "center", marginTop: "1rem" }}>
              <button type="button" className="btn" onClick={(event) => finishTask(event.currentTarget)}>{t.focus.markTaskDone}</button>
            </div>
          </div>
        )}
      </div>

      <div className="focus-foot">
        <span>{t.focus.todayMin} <NumberTicker value={today} /> min</span>
        {item && <span>{t.focus.onTask} <NumberTicker value={onTask} /> min</span>}
      </div>
    </div>
  );
}
