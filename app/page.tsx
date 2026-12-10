"use client";

import { CalendarRange, GraduationCap, NotebookPen, Timer } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { focusMinutesOn } from "../lib/alerts.ts";
import { upcomingExams, daysLeftLabel } from "../lib/exams.ts";
import { dailyBriefing, suggestStudyDays, stepProgress } from "../lib/planner.ts";
import { dateField } from "../lib/dates.ts";
import { dueTime } from "../lib/items.ts";
import { addSteps } from "../lib/store.ts";
import { Highlight } from "./ui/fx.tsx";
import { useApp } from "./ui/shell.tsx";
import { Check, CourseTag, Marks, Reasons, Slip, TaskRow } from "./ui/task.tsx";

const longDate = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
const shortDay = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });
};

/** Today: the briefing, the one task on the desk, and the rest of the shelf in order. */
export default function Today() {
  const { state, now, ranked, open, complete, openTask, notify } = useApp();
  const [showAll, setShowAll] = useState(false);
  const minutes = focusMinutesOn(state.sessions, now);
  const briefing = dailyBriefing(state.items, state.plans, now, minutes);
  // Today's work: anything overdue, due before midnight, or planned for today.
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  const todayKey = dateField(now);
  const todays = ranked.filter(({ item }) => dueTime(item) < endOfToday || state.plans[item.id]?.day === todayKey);
  // The memorable moment: finishing the last of today's work turns the lamp down.
  const hadTodays = useRef(false);
  if (todays.length) hadTodays.current = true;
  const cleared = ranked.length === 0 || (hadTodays.current && todays.length === 0);
  const first = cleared ? undefined : (todays[0] ?? ranked[0]);
  const rest = ranked.filter((entry) => entry !== first);
  const shown = showAll ? rest : rest.slice(0, 7);
  const exams = upcomingExams(open, now.getTime()).slice(0, 4);
  const week = 7 * 24 * 3_600_000;
  const completed = state.items.filter((item) => item.done && Math.abs(new Date(item.due).getTime() - now.getTime()) < week);

  // Put the marker stroke under the task the headline names.
  const headline = first && briefing.headline.includes(first.item.title)
    ? (() => {
        const [before, after] = briefing.headline.split(first.item.title);
        return <>{before}<Highlight>{first.item.title}</Highlight>{after}</>;
      })()
    : briefing.headline;

  function planStudy(examId: string) {
    const exam = open.find((item) => item.id === examId);
    if (!exam) return;
    const days = suggestStudyDays(exam, state.items, state.plans, now.getTime());
    if (!days.length) {
      notify({ text: "No free days left before this exam. Add a step for today in its details." });
      return;
    }
    addSteps(exam.id, days.map((day, i) => ({ title: `Study session ${i + 1}`, day })));
    notify({ text: `Planned ${days.length} study sessions: ${days.map(shortDay).join(", ")}`, action: { label: "Open", run: () => openTask(exam.id) } });
  }

  return (
    <div className="page">
      <header className="briefing">
        <p className="greeting"><time dateTime={now.toISOString().slice(0, 10)}>{longDate(now)}</time> · {briefing.greeting}</p>
        <h1>{headline}</h1>
        {briefing.lines.length > 0 && (
          <ul>
            {briefing.lines.map((line) => (
              <li key={line}><NotebookPen size={14} aria-hidden="true" />{line}</li>
            ))}
          </ul>
        )}
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {first ? (
          <motion.section
            key={first.item.id} className="desk" aria-label="On your desk"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="desk-task">
              <Check item={first.item} done={false} onToggle={() => complete(first.item)} />
              <h2 id="desk-title"><button type="button" onClick={() => openTask(first.item.id)}>{first.item.title}</button></h2>
              <div className="desk-meta">
                <CourseTag course={first.item.course} />
                <Slip item={first.item} />
                <Marks item={first.item} />
              </div>
              <Reasons reasons={first.reasons} />
            </div>
            <div className="desk-actions">
              <Link className="btn primary" href={`/focus?item=${encodeURIComponent(first.item.id)}`}><Timer size={16} aria-hidden="true" />Start focus</Link>
              <button type="button" className="btn" onClick={() => openTask(first.item.id)}>Details and steps</button>
            </div>
          </motion.section>
        ) : (
          <motion.section key="clear" className="desk clear" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <p>{ranked.length ? "The desk is clear. Today’s work is done." : "The desk is clear. Nothing is due."}</p>
            {ranked[0] && (
              <button type="button" className="link-btn" onClick={() => openTask(ranked[0].item.id)}>
                Get ahead on {ranked[0].item.title}
              </button>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {rest.length > 0 && (
        <section className="section" aria-labelledby="next-title">
          <h2 className="section-title" id="next-title">Up next <span className="num">{rest.length}</span></h2>
          <ul className="rows">
            <AnimatePresence initial={false}>
              {shown.map(({ item, reasons }) => (
                <motion.li
                  key={item.id} layout="position"
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  style={{ overflow: "hidden" }}
                >
                  <TaskRow item={item} reason={reasons[1]} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {rest.length > 7 && (
            <button type="button" className="link-btn" style={{ marginTop: "0.75rem" }} onClick={() => setShowAll((v) => !v)}>
              {showAll ? "Show fewer" : `Show all ${rest.length}`}
            </button>
          )}
        </section>
      )}

      {exams.length > 0 && (
        <section className="section" aria-labelledby="exams-title">
          <h2 className="section-title" id="exams-title">Exams ahead</h2>
          <ul className="rows">
            {exams.map(({ item, daysLeft }) => {
              const progress = stepProgress(state.plans[item.id]);
              return (
                <li key={item.id} className="row">
                  <GraduationCap size={18} aria-hidden="true" style={{ color: "var(--soon)" }} />
                  <button type="button" className="open" onClick={() => openTask(item.id)}>
                    <span className="title">{item.title}</span>
                    <span className="sub">
                      <CourseTag course={item.course} />
                      <span>{daysLeftLabel(daysLeft)}</span>
                      {progress && <span className="num">{progress.done}/{progress.total} sessions done</span>}
                    </span>
                  </button>
                  {progress ? <Slip item={item} /> : (
                    <button type="button" className="btn small" style={{ position: "relative", zIndex: 1 }} onClick={() => planStudy(item.id)}>
                      <CalendarRange size={14} aria-hidden="true" />Plan study days
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="hint" style={{ marginTop: "0.6rem" }}>Study days go on the lightest days before the exam. You can move or remove them in the exam’s details.</p>
        </section>
      )}

      {completed.length > 0 && (
        <details className="section">
          <summary className="section-title" style={{ cursor: "pointer" }}>Completed this week <span className="num">{completed.length}</span></summary>
          <ul className="rows">
            {completed.map((item) => <li key={item.id}><TaskRow item={item} /></li>)}
          </ul>
        </details>
      )}
    </div>
  );
}
