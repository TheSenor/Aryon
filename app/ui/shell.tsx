"use client";

import { Bell, CalendarDays, Command, Library, Moon, Plus, RefreshCw, Search, Settings, Sun, SunMedium, Timer } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { alerts, remindersDue } from "../../lib/alerts.ts";
import type { Alert } from "../../lib/alerts.ts";
import { courseIdentity } from "../../lib/course-identity.ts";
import { formatDue, formatTime, isSameDay } from "../../lib/dates.ts";
import type { Item } from "../../lib/items.ts";
import { rankItems } from "../../lib/planner.ts";
import type { Scored } from "../../lib/planner.ts";
import { importFeed, markReminded, setDone, useStore } from "../../lib/store.ts";
import type { State } from "../../lib/store.ts";
import { CommandPalette } from "./command-palette.tsx";
import { Settle } from "./fx.tsx";
import { ImportScreen } from "./import-screen.tsx";
import { TaskPanel } from "./task-panel.tsx";
import { nextTheme, setTheme, useTheme } from "./theme.tsx";

export type Toast = { id: number; text: string; action?: { label: string; run: () => void } };

type AppData = {
  state: State;
  now: Date;
  /** Unfinished items. */
  open: Item[];
  /** Unfinished items in smart-priority order, with reasons. */
  ranked: Scored[];
  courseHue: (course: string) => number | null;
  complete: (item: Item) => void;
  reopen: (item: Item) => void;
  activeId: string | null;
  openTask: (id: string) => void;
  closeTask: () => void;
  openPalette: (mode?: "search" | "add") => void;
  notify: (toast: Omit<Toast, "id">) => void;
  refresh: () => Promise<void>;
  refreshing: boolean;
};
const Data = createContext<AppData | null>(null);
export const useApp = () => useContext(Data)!;

const VIEWS = [
  { href: "/", label: "Today", icon: SunMedium, key: "1" },
  { href: "/week", label: "Week", icon: CalendarDays, key: "2" },
  { href: "/focus", label: "Focus", icon: Timer, key: "3" },
  { href: "/courses", label: "Courses", icon: Library, key: "4" },
  { href: "/settings", label: "Settings", icon: Settings, key: "5" },
];

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export function Shell({ children }: { children: ReactNode }) {
  const state = useStore();
  const path = usePathname();
  const router = useRouter();
  const [now, setNow] = useState(() => new Date());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [palette, setPalette] = useState<false | "search" | "add">(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Keeps "today" and every "due in" right while Aryon stays open.
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const notify = useCallback((toast: Omit<Toast, "id">) => {
    setToasts([{ ...toast, id: Date.now() }]);
  }, []);

  const complete = useCallback((item: Item) => {
    setDone(item.id, true);
    notify({ text: `Done: ${item.title}`, action: { label: "Undo", run: () => setDone(item.id, false) } });
  }, [notify]);

  const reopen = useCallback((item: Item) => {
    setDone(item.id, false);
    notify({ text: `Reopened: ${item.title}` });
  }, [notify]);

  const refresh = useCallback(async () => {
    if (!state?.feed) return;
    setRefreshing(true);
    const problem = await importFeed(state.feed);
    setRefreshing(false);
    notify({ text: problem ? `${problem} Your saved items are still here.` : "Up to date with Canvas" });
  }, [state?.feed, notify]);

  // Keyboard first: Ctrl+K anywhere; single keys when not typing.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPalette((open) => (open ? false : "search"));
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target) || palette) return;
      if (path === "/focus") return;
      const view = VIEWS.find((v) => v.key === event.key);
      if (view) { router.push(view.href); return; }
      if (event.key === "n") { event.preventDefault(); setPalette("add"); }
      if (event.key === "/") { event.preventDefault(); setPalette("search"); }
      if (event.key === "?") router.push("/settings#shortcuts");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [palette, path, router]);

  // In-app reminders (the browser half of US-30): one notice per deadline, 24 hours before.
  useEffect(() => {
    if (!state?.prefs.notify || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const due = remindersDue(state.items, state.reminded, now.getTime());
    if (!due.length) return;
    for (const item of due) {
      new Notification(`Due ${formatDue(item)}`, { body: `${item.title} · ${item.course}`, tag: item.id });
    }
    markReminded(due.map((item) => item.id));
  }, [state, now]);

  const hueOf = useMemo(() => {
    const order = state?.courseOrder ?? [];
    return (course: string) => {
      if (!course || course === "Other") return null;
      const index = order.indexOf(course);
      return index < 0 ? null : courseIdentity(index).hue;
    };
  }, [state?.courseOrder]);

  // Below 1024px the task panel is a modal sheet: the page behind it can't take focus.
  // Tied to the open task, not the panel, so the page is usable again the moment it closes.
  const wide = useWide();
  useEffect(() => {
    if (!activeId || wide) return;
    const behind = [...document.querySelectorAll<HTMLElement>(".main, .sidebar, .topbar, .tabbar")];
    behind.forEach((el) => { el.inert = true; });
    return () => behind.forEach((el) => { el.inert = false; });
  }, [activeId, wide]);

  if (!state) return null;
  if (!state.feed || path === "/import") return <MotionConfig reducedMotion="user"><ImportScreen canGoBack={!!state.feed} /></MotionConfig>;

  const open = state.items.filter((item) => !item.done);
  const ranked = rankItems(open, state.plans, now.getTime());
  const list = alerts(state.items, state.absences, now.getTime(), state.prefs.absence);
  const dueToday = open.filter((item) => isSameDay(new Date(item.due), now)).length;

  const value: AppData = {
    state, now, open, ranked, courseHue: hueOf, complete, reopen,
    activeId, openTask: setActiveId, closeTask: () => setActiveId(null),
    openPalette: (mode = "search") => setPalette(mode), notify, refresh, refreshing,
  };
  const focusRoom = path === "/focus";
  const active = activeId ? state.items.find((item) => item.id === activeId) : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <Data value={value}>
        <div className="app" data-panel={active ? "open" : "closed"}>
          {!focusRoom && <a className="skip-link" href="#main">Skip to content</a>}
          {!focusRoom && (
            <>
              <Sidebar path={path} dueToday={dueToday} alertCount={list.length} openAlerts={() => setAlertsOpen((o) => !o)} />
              <header className="topbar">
                <Link href="/" className="wordmark"><Mark />Aryon</Link>
                <button type="button" className="btn ghost icon" aria-label="Search and commands" onClick={() => setPalette("search")}><Search size={18} /></button>
                <AlertsButton count={list.length} onClick={() => setAlertsOpen((o) => !o)} />
                <Link href="/settings" className="btn ghost icon" aria-label="Settings"><Settings size={18} /></Link>
              </header>
            </>
          )}
          <main className="main" id="main">
            {focusRoom ? children : <Settle id={path}>{children}</Settle>}
          </main>
          {!focusRoom && (
            <nav className="tabbar" aria-label="Views">
              {VIEWS.slice(0, 2).map((view) => <Tab key={view.href} view={view} path={path} />)}
              <button type="button" className="add-tab" onClick={() => setPalette("add")} aria-label="Add a task">
                <span className="add-dot"><Plus size={18} /></span>
              </button>
              {VIEWS.slice(2, 4).map((view) => <Tab key={view.href} view={view} path={path} />)}
            </nav>
          )}
          <AnimatePresence>
            {alertsOpen && <AlertsPopover list={list} close={() => setAlertsOpen(false)} />}
          </AnimatePresence>
          <AnimatePresence>
            {active && <TaskPanel key={active.id} item={active} />}
          </AnimatePresence>
          <CommandPalette open={palette} setOpen={setPalette} />
          <Toasts toasts={toasts} dismiss={() => setToasts([])} />
        </div>
      </Data>
    </MotionConfig>
  );
}

export function Mark() {
  // A reading lamp over a desk line: Aryon's mark.
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4h10l3 7H4l3-7Z" />
      <path d="M12 11v7" />
      <path d="M5 20h14" />
    </svg>
  );
}

function Tab({ view, path }: { view: (typeof VIEWS)[number]; path: string }) {
  const Icon = view.icon;
  return (
    <Link href={view.href} aria-current={path === view.href ? "page" : undefined}>
      <Icon size={20} aria-hidden="true" />
      {view.label}
    </Link>
  );
}

function AlertsButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button type="button" className="btn ghost icon" aria-label={count ? `${count} alerts` : "Alerts"} onClick={onClick} style={{ position: "relative" }}>
      <Bell size={18} aria-hidden="true" />
      {count > 0 && <span aria-hidden="true" style={{ position: "absolute", top: 6, right: 7, width: 7, height: 7, borderRadius: "50%", background: "var(--urgent)" }} />}
    </button>
  );
}

function Sidebar({ path, dueToday, alertCount, openAlerts }: { path: string; dueToday: number; alertCount: number; openAlerts: () => void }) {
  const { state, now, openPalette, refresh, refreshing } = useApp();
  const theme = useTheme();
  const updated = state.updatedAt ? new Date(state.updatedAt) : null;
  const sample = state.feed === "sample" || state.simulated;
  return (
    <aside className="sidebar" aria-label="Aryon">
      <Link href="/" className="wordmark"><Mark />Aryon</Link>
      <button type="button" className="search-trigger" onClick={() => openPalette("search")}>
        <Search size={15} aria-hidden="true" />Search
        <kbd><Command size={11} aria-label="Ctrl or Cmd" /></kbd><kbd>K</kbd>
      </button>
      <nav className="nav-list" aria-label="Views">
        {VIEWS.map((view) => {
          const Icon = view.icon;
          return (
            <Link key={view.href} href={view.href} className="nav-link" aria-current={path === view.href ? "page" : undefined}>
              <Icon size={17} aria-hidden="true" />{view.label}
              {view.href === "/" && dueToday > 0 && <span className="count">{dueToday}</span>}
              <kbd className="key" aria-hidden="true">{view.key}</kbd>
            </Link>
          );
        })}
        <button type="button" className="nav-link" style={{ border: 0, background: "none", width: "100%" }} onClick={() => openPalette("add")}>
          <Plus size={17} aria-hidden="true" />New task<kbd className="key" aria-hidden="true">N</kbd>
        </button>
      </nav>
      <div className="sidebar-foot">
        <div className="sync" role="status">
          <strong><span className={`dot${sample ? " sample" : ""}`} aria-hidden="true" />{sample ? (state.feed === "sample" ? "Sample data" : "Simulated Canvas data") : "Canvas connected"}</strong>
          {updated && <span>{refreshing ? "Refreshing…" : `Updated ${isSameDay(updated, now) ? `at ${formatTime(updated)}` : formatDue({ due: state.updatedAt!, allDay: false })}`}</span>}
        </div>
        <div className="sidebar-actions">
          <button type="button" className="btn ghost icon" aria-label="Refresh from Canvas" onClick={refresh} disabled={refreshing}>
            <RefreshCw size={16} aria-hidden="true" />
          </button>
          <AlertsButton count={alertCount} onClick={openAlerts} />
          <button type="button" className="btn ghost icon" aria-label={`Switch to ${nextTheme(theme)} theme`} onClick={(e) => setTheme(nextTheme(theme), e.currentTarget)}>
            {nextTheme(theme) === "dark" ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </aside>
  );
}

/** Magic UI "Animated List" idea: alerts arrive one after another, most important first. */
function AlertsPopover({ list, close }: { list: Alert[]; close: () => void }) {
  const { openTask } = useApp();
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    const onDown = (event: PointerEvent) => {
      if (ref.current && event.target instanceof Node && !ref.current.contains(event.target)) close();
    };
    window.addEventListener("keydown", onKey);
    setTimeout(() => window.addEventListener("pointerdown", onDown));
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [close]);
  return (
    <motion.div
      ref={ref} tabIndex={-1} className="alerts-pop" role="dialog" aria-label="Alerts"
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.18 }}
    >
      <h2>{list.length ? "Needs your attention" : "Nothing needs your attention"}</h2>
      {list.map((alert, index) => (
        <motion.button
          key={alert.id} type="button" className="alert" data-kind={alert.kind}
          initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * index, duration: 0.2 }}
          onClick={() => {
            close();
            if (alert.itemId) openTask(alert.itemId);
            else router.push("/courses");
          }}
        >
          <Bell size={15} aria-hidden="true" />
          <strong>{alert.title}</strong>
          <span>{alert.detail}{alert.kind !== "absence" && ` · ${alert.course === "Other" ? "No course" : alert.course}`}</span>
        </motion.button>
      ))}
    </motion.div>
  );
}

/** Undo stays for 10 seconds, and pauses while the pointer or focus is on it. */
function Toasts({ toasts, dismiss }: { toasts: Toast[]; dismiss: () => void }) {
  const [paused, setPaused] = useState(false);
  const toast = toasts[0];
  useEffect(() => {
    if (!toast || paused) return;
    const timer = setTimeout(dismiss, 10_000);
    return () => clearTimeout(timer);
  }, [toast, paused, dismiss]);
  return (
    <div className="toasts" role="status" aria-live="polite"
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} className="toast"
            initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
            <span>{toast.text}</span>
            {toast.action && <button type="button" onClick={() => { toast.action!.run(); dismiss(); }}>{toast.action.label}</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const WIDE = "(min-width: 1024px)";
const subscribeWide = (onChange: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
/** Whether the task panel sits beside the page (wide) or over it as a sheet; follows window resizes. */
export function useWide() {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);
}
