"use client";

import { Command } from "cmdk";
import { CalendarDays, CircleCheck, Download, Library, Moon, Plus, RefreshCw, Search, Settings, Sun, SunMedium, Timer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dateField, formatDue } from "../../lib/dates.ts";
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
  const { state, now, ranked, openTask, notify, refresh } = useApp();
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
    run(() => notify({ text: `Added “${quick.title}” · ${formatDue({ due, allDay: false })}`, action: { label: "Open", run: () => openTask(id) } }));
  }

  const adding = open === "add";
  return (
    <Command.Dialog
      open={!!open}
      onOpenChange={(next) => (next ? setOpen("search") : close())}
      label={adding ? "Add a task" : "Search and commands"}
      shouldFilter={!adding}
      loop
    >
      <div className="palette-input">
        {adding ? <Plus size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
        <Command.Input
          value={text} onValueChange={setText}
          placeholder={adding ? "Essay draft fri 18:00 #finance" : "Search tasks, or type a command…"}
        />
      </div>
      <Command.List>
        {!adding && !text.trim() && <Command.Empty>Nothing here yet.</Command.Empty>}

        {text.trim() && (
          <Command.Group heading="New task" forceMount>
            <Command.Item value={`add ${text}`} forceMount onSelect={add} disabled={!quick.title}>
              <Plus size={16} aria-hidden="true" />
              <span className="quick-preview">
                <span className="label">{quick.title ? <>Add “{quick.title}”</> : "Type a title"}</span>
              </span>
              <span className="meta">
                {quick.course && <><CourseTag course={quick.course} />{newCourse && "(new)"}</>}
                <time>{quick.due ? formatDue({ due: quick.due, allDay: false }) : "Today, 23:59"}</time>
              </span>
            </Command.Item>
          </Command.Group>
        )}
        {adding && !text.trim() && (
          <Command.Group heading="Write it the way you'd say it">
            <Command.Item disabled value="hint-1"><CalendarDays size={16} aria-hidden="true" /><span className="label">Dates: today, tomorrow, fri, 14 dec, 14/12</span></Command.Item>
            <Command.Item disabled value="hint-2"><Timer size={16} aria-hidden="true" /><span className="label">Times: 18:00, 6pm</span></Command.Item>
            <Command.Item disabled value="hint-3"><Library size={16} aria-hidden="true" /><span className="label">Course: #finance picks your course by name</span></Command.Item>
          </Command.Group>
        )}

        {!adding && (
          <>
            <Command.Group heading="Go to">
              <Command.Item value="today briefing" onSelect={() => run(() => router.push("/"))}><SunMedium size={16} aria-hidden="true" />Today<span className="meta"><kbd>1</kbd></span></Command.Item>
              <Command.Item value="week calendar plan" onSelect={() => run(() => router.push("/week"))}><CalendarDays size={16} aria-hidden="true" />Week<span className="meta"><kbd>2</kbd></span></Command.Item>
              <Command.Item value="focus timer" onSelect={() => run(() => router.push("/focus"))}><Timer size={16} aria-hidden="true" />Focus<span className="meta"><kbd>3</kbd></span></Command.Item>
              <Command.Item value="courses grades absences progress" onSelect={() => run(() => router.push("/courses"))}><Library size={16} aria-hidden="true" />Courses<span className="meta"><kbd>4</kbd></span></Command.Item>
              <Command.Item value="settings preferences" onSelect={() => run(() => router.push("/settings"))}><Settings size={16} aria-hidden="true" />Settings<span className="meta"><kbd>5</kbd></span></Command.Item>
            </Command.Group>
            <Command.Group heading="Tasks">
              {ranked.slice(0, 60).map(({ item }) => (
                <Command.Item key={item.id} value={`${item.title} ${courseLabel(item.course)} ${item.id}`} onSelect={() => run(() => openTask(item.id))}>
                  <CircleCheck size={16} aria-hidden="true" />
                  <span className="label">{item.title}</span>
                  <span className="meta"><CourseTag course={item.course} short /><time>{formatDue(item)}</time></span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Actions">
              <Command.Item value="new task add" onSelect={() => setOpen("add")}><Plus size={16} aria-hidden="true" />New task<span className="meta"><kbd>N</kbd></span></Command.Item>
              {ranked[0] && (
                <Command.Item value={`start focus ${ranked[0].item.title}`} onSelect={() => run(() => router.push(`/focus?item=${encodeURIComponent(ranked[0].item.id)}`))}>
                  <Timer size={16} aria-hidden="true" /><span className="label">Start focus on {ranked[0].item.title}</span>
                </Command.Item>
              )}
              <Command.Item value="refresh canvas sync" onSelect={() => run(refresh)}><RefreshCw size={16} aria-hidden="true" />Refresh from Canvas</Command.Item>
              <Command.Item value="theme dark light appearance" onSelect={() => run(() => setTheme(nextTheme(theme), document.querySelector(".search-trigger") as HTMLElement | null))}>
                {nextTheme(theme) === "dark" ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}Switch to {nextTheme(theme)} theme
              </Command.Item>
              <Command.Item value="import canvas link feed" onSelect={() => run(() => router.push("/import"))}><Download size={16} aria-hidden="true" />Import a Canvas link</Command.Item>
            </Command.Group>
          </>
        )}
      </Command.List>
      <div className="palette-foot" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
        <span><kbd>↵</kbd> {adding ? "add" : "open"}</span>
        <span><kbd>Esc</kbd> close</span>
      </div>
    </Command.Dialog>
  );
}
