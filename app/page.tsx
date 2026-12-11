"use client";

import { CalendarRange, ChevronLeft, ChevronRight, GraduationCap, NotebookPen, Timer } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { focusMinutesOn } from "../lib/alerts.ts";
import { dateField, locale } from "../lib/dates.ts";
import { upcomingExams, daysLeftLabel } from "../lib/exams.ts";
import { allGrades, courseAverage, courseGrade, formatPercent } from "../lib/grades.ts";
import { useT } from "./ui/lang.tsx";
import { dueTime } from "../lib/items.ts";
import { courseProgress } from "../lib/progress.ts";
import { dailyBriefing, suggestStudyDays, stepProgress } from "../lib/planner.ts";
import type { Scored } from "../lib/planner.ts";
import { addSteps } from "../lib/store.ts";
import { NumberTicker } from "./ui/fx.tsx";
import { useApp } from "./ui/shell.tsx";
import { Check, CourseTag, PriorityMark, Slip, StatusPill, TaskRow, TypeLabel, useStatus } from "./ui/task.tsx";

const EASE = [0.16, 1, 0.3, 1] as const;
const DECK = 5;

const longDate = (date: Date) => {
  const text = date.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" });
  return text.charAt(0).toUpperCase() + text.slice(1);
};
const shortDay = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale(), { weekday: "short", day: "numeric" });
};

/**
 * Today, the student's command center: the briefing, a deck of the most relevant
 * work (each card opens the full task workspace), then what comes after, the
 * exams to study for, and how each course is going.
 */
export default function Today() {
  const { state, now, ranked, open, openTask, notify } = useApp();
  const t = useT();
  const [showAll, setShowAll] = useState(false);
  const minutes = focusMinutesOn(state.sessions, now);
  const briefing = dailyBriefing(state.items, state.plans, now, minutes);
  // Today's work: anything overdue, due before midnight, or planned for today.
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  const todayKey = dateField(now);
  const isTodays = ({ item }: Scored) => dueTime(item) < endOfToday || state.plans[item.id]?.day === todayKey;
  const todays = ranked.filter(isTodays);
  // The memorable moment: finishing the last of today's work clears the desk.
  const hadTodays = useRef(false);
  if (todays.length) hadTodays.current = true;
  const cleared = ranked.length === 0 || (hadTodays.current && todays.length === 0);
  // The deck: today's work first, then the next most relevant, five at most.
  const deck = cleared ? [] : [...todays, ...ranked.filter((entry) => !isTodays(entry))].slice(0, DECK);
  const inDeck = new Set(deck.map(({ item }) => item.id));
  const exams = upcomingExams(open, now.getTime()).slice(0, 4);
  // Exams have their own section below, so they are not listed twice.
  const examIds = new Set(exams.map(({ item }) => item.id));
  const rest = ranked.filter(({ item }) => !inDeck.has(item.id) && !examIds.has(item.id));
  const shown = showAll ? rest : rest.slice(0, 7);
  const week = 7 * 24 * 3_600_000;
  const completed = state.items.filter((item) => item.done && Math.abs(new Date(item.due).getTime() - now.getTime()) < week);
  const doneToday = state.items.filter((item) => item.done && dueTime(item) < endOfToday && dueTime(item) >= endOfToday - 24 * 3_600_000).length;
  const courses = courseLines(state, open);

  function planStudy(examId: string) {
    const exam = open.find((item) => item.id === examId);
    if (!exam) return;
    const days = suggestStudyDays(exam, state.items, state.plans, now.getTime());
    if (!days.length) {
      notify({ text: t.today.noFreeDays });
      return;
    }
    addSteps(exam.id, days.map((day, i) => ({ title: t.today.studySession(i + 1), day })));
    notify({ text: t.today.planned(days.length, days.map(shortDay).join(", ")), action: { label: t.toast.open, run: () => openTask(exam.id) } });
  }

  return (
    <div className="page">
      <header className="briefing">
        <p className="greeting"><time dateTime={now.toISOString().slice(0, 10)}>{longDate(now)}</time> · {briefing.greeting}</p>
        <h1>{briefing.headline}</h1>
        {briefing.lines.length > 0 && (
          <ul>
            {briefing.lines.map((line) => (
              <li key={line}><NotebookPen size={14} aria-hidden="true" />{line}</li>
            ))}
          </ul>
        )}
      </header>

      <Deck deck={deck} cleared={cleared} doneToday={doneToday} todays={todays.length} />

      {rest.length > 0 && (
        <section className="section" aria-labelledby="next-title">
          <h2 className="section-title" id="next-title">{t.today.afterThat} <span className="num">{rest.length}</span></h2>
          <ul className="rows">
            <AnimatePresence initial={false}>
              {shown.map(({ item, reasons }) => (
                <motion.li
                  key={item.id} layout="position"
                  initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 12, transition: { duration: 0.16 } }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  <TaskRow item={item} reason={reasons[1]} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {rest.length > 7 && (
            <button type="button" className="link-btn" style={{ marginTop: "0.75rem" }} onClick={() => setShowAll((v) => !v)}>
              {showAll ? t.today.showFewer : t.today.showAll(rest.length)}
            </button>
          )}
        </section>
      )}

      {exams.length > 0 && (
        <section className="section" aria-labelledby="exams-title">
          <h2 className="section-title" id="exams-title">{t.today.exams}</h2>
          <ul className="rows">
            {exams.map(({ item, daysLeft }) => {
              const progress = stepProgress(state.plans[item.id]);
              return (
                <li key={item.id} className="row">
                  <GraduationCap size={18} aria-hidden="true" style={{ color: "var(--soon)" }} />
                  <button type="button" className="open" onClick={(event) => openTask(item.id, event.currentTarget.closest(".row"))}>
                    <span className="title">{item.title}</span>
                    <span className="sub">
                      <CourseTag course={item.course} />
                      <span>{daysLeftLabel(daysLeft)}</span>
                      {progress && <span className="num">{t.today.sessionsDone(progress.done, progress.total)}</span>}
                    </span>
                  </button>
                  {progress ? <Slip item={item} /> : (
                    <button type="button" className="btn small" style={{ position: "relative", zIndex: 1 }} onClick={() => planStudy(item.id)}>
                      <CalendarRange size={14} aria-hidden="true" />{t.today.planStudy}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="hint" style={{ marginTop: "0.6rem" }}>{t.today.studyHint}</p>
        </section>
      )}

      {courses.length > 0 && (
        <section className="section" aria-labelledby="courses-title">
          <h2 className="section-title" id="courses-title">
            {t.today.coursesTitle}
            <Link href="/courses" className="link-btn section-link">{t.today.allCourses}<ChevronRight size={14} aria-hidden="true" /></Link>
          </h2>
          <ul className="rows">
            {courses.map((line) => (
              <li key={line.course} className="course-line">
                <CourseTag course={line.course} />
                <span className="cl-progress">
                  {line.total > 0 ? (
                    <>
                      <span><NumberTicker value={line.done} />/<span className="num">{line.total}</span> {t.today.doneCount}</span>
                      <span className="rule-meter" aria-hidden="true"><span style={{ transform: `scaleX(${line.percent / 100})` }} /></span>
                    </>
                  ) : <span className="faint">{t.today.noCanvasWork}</span>}
                </span>
                <span className="cl-grade">
                  {line.grade === undefined ? <span className="faint">{t.today.noGrade}</span>
                    : line.grade === null ? <span className="faint">{t.today.gradeHidden}</span>
                    : <>{line.fromCanvas ? t.today.grade : t.today.average} <span className="num">{formatPercent(line.grade)}</span></>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {completed.length > 0 && (
        <details className="section">
          <summary className="section-title" style={{ cursor: "pointer" }}>{t.today.completed} <span className="num">{completed.length}</span></summary>
          <ul className="rows">
            {completed.map((item) => <li key={item.id}><TaskRow item={item} /></li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

/** The deck of task cards: swipe on a phone, scroll or use the arrows on a laptop. */
function Deck({ deck, cleared, doneToday, todays }: { deck: Scored[]; cleared: boolean; doneToday: number; todays: number }) {
  const { ranked, openTask } = useApp();
  const t = useT();
  const strip = useRef<HTMLUListElement>(null);
  const move = (direction: 1 | -1) => {
    const list = strip.current;
    if (!list) return;
    const card = list.querySelector("li");
    list.scrollBy({ left: direction * ((card?.getBoundingClientRect().width ?? 260) + 12), behavior: "smooth" });
  };
  return (
    <section className="deck-section" aria-labelledby="deck-title">
      <div className="deck-head">
        <div>
          <h2 className="section-title" id="deck-title">{t.today.upNext}</h2>
          {!cleared && <p className="hint">{t.today.deckHint}</p>}
        </div>
        {!cleared && (
          <div className="deck-tools">
            {doneToday + todays > 0 && <span className="deck-progress">{t.today.progressToday(doneToday, doneToday + todays)}</span>}
            {deck.length > 3 && (
              <span className="deck-arrows">
                <button type="button" className="btn icon small ghost" aria-label={t.today.prevCards} onClick={() => move(-1)}><ChevronLeft size={16} /></button>
                <button type="button" className="btn icon small ghost" aria-label={t.today.nextCards} onClick={() => move(1)}><ChevronRight size={16} /></button>
              </span>
            )}
          </div>
        )}
      </div>
      {cleared ? (
        <motion.div key="clear" className="desk clear" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <p>{ranked.length ? t.today.clearDone : t.today.clearNothing}</p>
          {ranked[0] && (
            <button type="button" className="link-btn" onClick={() => openTask(ranked[0].item.id)}>
              {t.today.getAhead(ranked[0].item.title)}
            </button>
          )}
        </motion.div>
      ) : (
        <ul ref={strip} className="deck" aria-label={t.today.upNext}>
          <AnimatePresence mode="popLayout">
            {deck.map((entry, index) => (
              <FlashCard key={entry.item.id} entry={entry} index={index} total={deck.length} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

/** One task as a card: type, title, course, a short description, deadline, priority and status. */
function FlashCard({ entry, index, total }: { entry: Scored; index: number; total: number }) {
  const { complete, openTask } = useApp();
  const t = useT();
  const reduce = useReducedMotion();
  const { item, reasons } = entry;
  const status = useStatus(item);
  const first = index === 0;
  const description = item.brief || item.instructions || "";
  const fallback = item.source === "manual" ? t.today.ownTask : t.today.noBrief;
  return (
    <motion.li
      layout={reduce ? false : "position"}
      className="fcard" data-first={first}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -6, transition: { duration: 0.22, ease: EASE } }}
      transition={{ duration: 0.36, delay: reduce ? 0 : 0.05 * index, ease: EASE }}
      aria-label={t.today.cardOf(index + 1, total)}
    >
      <div className="fc-top">
        <TypeLabel item={item} />
        {first && <span className="next-mark">{t.today.doFirst}</span>}
        {(status === "in-progress" || status === "late") && <StatusPill item={item} />}
        <span className="fc-check"><Check item={item} done={item.done} onToggle={(el) => complete(item, el)} /></span>
      </div>
      <h3 className="fc-title">
        <button type="button" className="open" onClick={(event) => openTask(item.id, event.currentTarget.closest(".fcard"))} aria-haspopup="dialog">
          {item.title}
        </button>
      </h3>
      <CourseTag course={item.course} />
      <p className="fc-desc" data-empty={!description || undefined}>{description || fallback}</p>
      {/* The first reason is always the deadline, which the foot already shows. */}
      {reasons[1] && <p className="fc-why" data-tone={reasons[1].tone}>{reasons[1].label}</p>}
      <div className="fc-foot">
        <Slip item={item} />
        <PriorityMark item={item} />
      </div>
      {first && (
        <Link className="btn primary small fc-focus" href={`/focus?item=${encodeURIComponent(item.id)}`}>
          <Timer size={14} aria-hidden="true" />{t.today.startFocus}
        </Link>
      )}
    </motion.li>
  );
}

type CourseLine = {
  course: string; done: number; total: number; percent: number;
  /** The course grade: Canvas's total when released, else the average of known grades. */
  grade: number | null | undefined; fromCanvas: boolean;
};

/** One line per course with open work or grades: progress (US-51) and grade (US-44, US-54). */
function courseLines(state: ReturnType<typeof useApp>["state"], open: ReturnType<typeof useApp>["open"]): CourseLine[] {
  const progress = new Map(courseProgress(state.items).map((p) => [p.course, p]));
  const names = [...new Set([...open.map((item) => item.course), ...state.grades.map((g) => g.course), ...state.myGrades.map((g) => g.course)])]
    .filter((name) => name && name !== "Other")
    .sort((a, b) => a.localeCompare(b));
  return names.map((course) => {
    const p = progress.get(course) ?? { done: 0, total: 0, percent: 0 };
    const canvas = courseGrade(state.grades, course);
    const average = courseAverage(allGrades(state.items, state.myGrades, course));
    const grade = canvas ?? (average ?? undefined);
    return { course, done: p.done, total: p.total, percent: p.percent, grade, fromCanvas: canvas !== undefined };
  });
}
