"use client";

import { Command } from "cmdk";
import { CalendarDays, CircleCheck, Download, Languages, Library, Moon, Plus, RefreshCw, Search, Settings, Sun, SunMedium, Timer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dateField, formatDue } from "../../lib/dates.ts";
import { setLang } from "../../lib/i18n.ts";
import { useT } from "./lang.tsx";
import { parseQuickAdd } from "../../lib/planner.ts";
import { addTask } from "../../lib/store.ts";
import { useApp } from "./shell.tsx";
import { CourseTag, courseLabel } from "./task.tsx";
import { nextTheme, setTheme, useTheme } from "./theme.tsx";

type Mode = false | "search" | "add";

/**
 * Ctrl+K: go anywhere, find any task, add one in plain words
 * ("Essay draft fri 18:00 #marketing"), start focus, switch theme, refresh.
 */
export function CommandPalette({ open, setOpen }: { open: Mode; setOpen: (mode: Mode) => void }) {
  const { state, lang, now, ranked, openTask, notify, refresh } = useApp();
  const t = useT();
  const p = t.palette;
  const router = useRouter();
  const theme = useTheme();
  const [text, setText] = useState("");
  const courses = [...new Set(state.items.map((item) => item.course))].filter((c) => c !== "Other").sort();
  const quick = parseQuickAdd(text, courses, now);
  const newCourse = quick.course && !courses.includes(quick.course);

  function close() {
    setOpen(false);
    setText("");
  }
  function run(action: () => void) {
    close();
    action();
  }
  function add() {
    if (!quick.title) return;
    const due = quick.due ?? `${dateField(now)}T23:59`;
    const id = addTask({ title: quick.title, course: quick.course ?? "Other", due });
    run(() => notify({ text: p.added(quick.title, formatDue({ due, allDay: false })), action: { label: t.toast.open, run: () => openTask(id) } }));
  }

  const adding = open === "add";
  return (
    <Command.Dialog
      open={!!open}
      onOpenChange={(next) => (next ? setOpen("search") : close())}
      label={adding ? p.addLabel : p.searchLabel}
      shouldFilter={!adding}
      loop
    >
      <div className="palette-input">
        {adding ? <Plus size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
        <Command.Input
          value={text} onValueChange={setText}
          placeholder={adding ? p.addPlaceholder : p.searchPlaceholder}
        />
      </div>
      <Command.List>
        {!adding && !text.trim() && <Command.Empty>{p.empty}</Command.Empty>}

        {text.trim() && (
          <Command.Group heading={p.newTask} forceMount>
            <Command.Item value={`add ${text}`} forceMount onSelect={add} disabled={!quick.title}>
              <Plus size={16} aria-hidden="true" />
              <span className="quick-preview">
                <span className="label">{quick.title ? p.add(quick.title) : p.typeTitle}</span>
              </span>
              <span className="meta">
                {quick.course && <><CourseTag course={quick.course} />{newCourse && p.newCourse}</>}
                <time>{quick.due ? formatDue({ due: quick.due, allDay: false }) : p.todayDefault}</time>
              </span>
            </Command.Item>
          </Command.Group>
        )}
        {adding && !text.trim() && (
          <Command.Group heading={p.hintHeading}>
            <Command.Item disabled value="hint-1"><CalendarDays size={16} aria-hidden="true" /><span className="label">{p.hintDates}</span></Command.Item>
            <Command.Item disabled value="hint-2"><Timer size={16} aria-hidden="true" /><span className="label">{p.hintTimes}</span></Command.Item>
            <Command.Item disabled value="hint-3"><Library size={16} aria-hidden="true" /><span className="label">{p.hintCourse}</span></Command.Item>
          </Command.Group>
        )}

        {!adding && (
          <>
            <Command.Group heading={p.goTo}>
              <Command.Item value={`today briefing ${t.nav.today}`} onSelect={() => run(() => router.push("/"))}><SunMedium size={16} aria-hidden="true" />{t.nav.today}<span className="meta"><kbd>1</kbd></span></Command.Item>
              <Command.Item value={`week calendar plan ${t.nav.week}`} onSelect={() => run(() => router.push("/week"))}><CalendarDays size={16} aria-hidden="true" />{t.nav.week}<span className="meta"><kbd>2</kbd></span></Command.Item>
              <Command.Item value={`focus timer ${t.nav.focus}`} onSelect={() => run(() => router.push("/focus"))}><Timer size={16} aria-hidden="true" />{t.nav.focus}<span className="meta"><kbd>3</kbd></span></Command.Item>
              <Command.Item value={`courses grades absences progress ${t.nav.courses}`} onSelect={() => run(() => router.push("/courses"))}><Library size={16} aria-hidden="true" />{t.nav.courses}<span className="meta"><kbd>4</kbd></span></Command.Item>
              <Command.Item value={`settings preferences ${t.nav.settings}`} onSelect={() => run(() => router.push("/settings"))}><Settings size={16} aria-hidden="true" />{t.nav.settings}<span className="meta"><kbd>5</kbd></span></Command.Item>
            </Command.Group>
            <Command.Group heading={p.tasks}>
              {ranked.slice(0, 60).map(({ item }) => (
                <Command.Item key={item.id} value={`${item.title} ${courseLabel(item.course)} ${item.id}`} onSelect={() => run(() => openTask(item.id))}>
                  <CircleCheck size={16} aria-hidden="true" />
                  <span className="label">{item.title}</span>
                  <span className="meta"><CourseTag course={item.course} short /><time>{formatDue(item)}</time></span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading={p.actions}>
              <Command.Item value={`new task add ${t.newTask}`} onSelect={() => setOpen("add")}><Plus size={16} aria-hidden="true" />{t.newTask}<span className="meta"><kbd>N</kbd></span></Command.Item>
              {ranked[0] && (
                <Command.Item value={`start focus ${ranked[0].item.title}`} onSelect={() => run(() => router.push(`/focus?item=${encodeURIComponent(ranked[0].item.id)}`))}>
                  <Timer size={16} aria-hidden="true" /><span className="label">{p.startFocusOn(ranked[0].item.title)}</span>
                </Command.Item>
              )}
              <Command.Item value={`refresh canvas sync ${t.refreshFromCanvas}`} onSelect={() => run(refresh)}><RefreshCw size={16} aria-hidden="true" />{t.refreshFromCanvas}</Command.Item>
              <Command.Item value={`theme dark light appearance ${t.switchTheme(nextTheme(theme) as "light" | "dark")}`} onSelect={() => run(() => setTheme(nextTheme(theme), document.querySelector(".search-trigger") as HTMLElement | null))}>
                {nextTheme(theme) === "dark" ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}{t.switchTheme(nextTheme(theme) as "light" | "dark")}
              </Command.Item>
              <Command.Item value={`import canvas link feed ${p.importLink}`} onSelect={() => run(() => router.push("/import"))}><Download size={16} aria-hidden="true" />{p.importLink}</Command.Item>
              <Command.Item value="language idioma english español spanish" onSelect={() => run(() => setLang(lang === "en" ? "es" : "en"))}><Languages size={16} aria-hidden="true" />{p.language}</Command.Item>
            </Command.Group>
          </>
        )}
      </Command.List>
      <div className="palette-foot" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> {p.move}</span>
        <span><kbd>↵</kbd> {adding ? p.addVerb : p.open}</span>
        <span><kbd>Esc</kbd> {p.close}</span>
      </div>
    </Command.Dialog>
  );
}
