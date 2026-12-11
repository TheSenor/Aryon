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
import type { CourseIcon } from "../../lib/course-identity.ts";
import { formatDue, formatTime, isSameDay } from "../../lib/dates.ts";
import { useLang, useT } from "./lang.tsx";
import type { Lang } from "../../lib/i18n.ts";
import type { Item } from "../../lib/items.ts";
import { rankItems } from "../../lib/planner.ts";
import type { Scored } from "../../lib/planner.ts";
import { importFeed, markReminded, setDone, useStore } from "../../lib/store.ts";
import type { State } from "../../lib/store.ts";
import { CommandPalette } from "./command-palette.tsx";
import { LogoMark, Logo } from "./brand.tsx";
import { celebrate, Settle, SkeletonLine } from "./fx.tsx";
import { ImportScreen } from "./import-screen.tsx";
import { TaskPanel } from "./task-panel.tsx";
import { nextTheme, setTheme, useTheme } from "./theme.tsx";

export type Toast = { id: number; text: string; action?: { label: string; run: () => void } };

type AppData = {
  state: State;
  lang: Lang;
  now: Date;
  /** Unfinished items. */
  open: Item[];
  /** Unfinished items in smart-priority order, with reasons. */
  ranked: Scored[];
  courseHue: (course: string) => number | null;
  /** The course's line icon, or null for "No course". */
  courseIcon: (course: string) => CourseIcon | null;
  /** Marks the task done, with confetti from the control that did it. */
  complete: (item: Item, from?: Element | null) => void;
  reopen: (item: Item) => void;
  activeId: string | null;
  /** Opens the task workspace; it grows out of `from` when given. */
  openTask: (id: string, from?: Element | null) => void;
  /** Where the open workspace grew from, in viewport pixels. */
  origin: DOMRect | null;
  closeTask: () => void;
  openPalette: (mode?: "search" | "add") => void;
  notify: (toast: Omit<Toast, "id">) => void;
  refresh: () => Promise<void>;
  refreshing: boolean;
};
const Data = createContext<AppData | null>(null);
export const useApp = () => useContext(Data)!;

const VIEWS = [
  { href: "/", name: "today", icon: SunMedium, key: "1" },
  { href: "/week", name: "week", icon: CalendarDays, key: "2" },
  { href: "/focus", name: "focus", icon: Timer, key: "3" },
  { href: "/courses", name: "courses", icon: Library, key: "4" },
  { href: "/settings", name: "settings", icon: Settings, key: "5" },
] as const;

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export function Shell({ children }: { children: ReactNode }) {
  const state = useStore();
  const lang = useLang();
  const t = useT();
  const path = usePathname();
  const router = useRouter();
  const [now, setNow] = useState(() => new Date());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [origin, setOrigin] = useState<DOMRect | null>(null);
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

  const complete = useCallback((item: Item, from?: Element | null) => {
    celebrate(from);
    setDone(item.id, true);
    notify({ text: t.toast.done(item.title), action: { label: t.toast.undo, run: () => setDone(item.id, false) } });
  }, [notify, t]);

  const reopen = useCallback((item: Item) => {
    setDone(item.id, false);
    notify({ text: t.toast.reopened(item.title) });
  }, [notify, t]);

  const openTask = useCallback((id: string, from?: Element | null) => {
    setOrigin(from?.isConnected ? from.getBoundingClientRect() : null);
    setActiveId(id);
  }, []);

  const refresh = useCallback(async () => {
    if (!state?.feed) return;
    setRefreshing(true);
    const problem = await importFeed(state.feed);
    setRefreshing(false);
    notify({ text: problem ? t.toast.keptItems(problem) : t.toast.upToDate });
  }, [state?.feed, notify, t]);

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
      new Notification(t.toast.dueNotice(formatDue(item)), { body: `${item.title} · ${item.course}`, tag: item.id });
    }
    markReminded(due.map((item) => item.id));
  }, [state, now, t]);

  const identityOf = useMemo(() => {
    const order = state?.courseOrder ?? [];
    return (course: string) => {
      if (!course || course === "Other") return null;
      const index = order.indexOf(course);
      return index < 0 ? null : courseIdentity(index);
    };
  }, [state?.courseOrder]);

  // On the developer's own computer, a Canvas token in .env.local connects Aryon to Canvas by itself:
  // first run, sample data and simulated data switch to the real feed, and an old import is refreshed.
  // A calendar link the student pasted is never replaced.
  const autoConnected = useRef(false);
  const loaded = !!state;
  const feedNow = state?.feed ?? null;
  const simulatedNow = !!state?.simulated;
  const updatedNow = state?.updatedAt ?? null;
  useEffect(() => {
    if (!loaded || autoConnected.current) return;
    autoConnected.current = true;
    const ownLink = feedNow && feedNow !== "sample" && feedNow !== "canvas-api";
    if (ownLink) return;
    const stale = !updatedNow || Date.now() - new Date(updatedNow).getTime() > 30 * 60_000;
    if (feedNow === "canvas-api" && !simulatedNow && !stale) return;
    fetch("/api/import").then((r) => r.json()).then(async (info) => {
      if (!info?.canvasApi) return;
      const problem = await importFeed("canvas-api");
      if (problem) notify({ text: t.toast.keptItems(problem) });
    }).catch(() => {});
  }, [loaded, feedNow, simulatedNow, updatedNow, notify, t]);

  // The task workspace is modal: the page behind it can't take focus.
  // Tied to the open task, not the workspace, so the page is usable again the moment it closes.
  useEffect(() => {
    if (!activeId) return;
    const behind = [...document.querySelectorAll<HTMLElement>(".main, .sidebar, .topbar, .tabbar")];
    behind.forEach((el) => { el.inert = true; });
    return () => behind.forEach((el) => { el.inert = false; });
  }, [activeId]);

  if (!state) return <Loading label={t.loading} />;
  if (!state.feed || path === "/import") return <MotionConfig reducedMotion="user"><ImportScreen canGoBack={!!state.feed} /></MotionConfig>;

  const open = state.items.filter((item) => !item.done);
  const ranked = rankItems(open, state.plans, now.getTime());
  const list = alerts(state.items, state.absences, now.getTime(), state.prefs.absence);
  const dueToday = open.filter((item) => isSameDay(new Date(item.due), now)).length;

  const value: AppData = {
    state, lang, now, open, ranked, complete, reopen, origin,
    courseHue: (course) => identityOf(course)?.hue ?? null,
    courseIcon: (course) => identityOf(course)?.icon ?? null,
    activeId, openTask, closeTask: () => setActiveId(null),
    openPalette: (mode = "search") => setPalette(mode), notify, refresh, refreshing,
  };
  const focusRoom = path === "/focus";
  const active = activeId ? state.items.find((item) => item.id === activeId) : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <Data value={value}>
        <div className="app" data-panel={active ? "open" : "closed"}>
          {!focusRoom && <a className="skip-link" href="#main">{t.skip}</a>}
          {!focusRoom && (
            <>
              <Sidebar path={path} dueToday={dueToday} alertCount={list.length} openAlerts={() => setAlertsOpen((o) => !o)} />
              <header className="topbar">
                <Link href="/" className="wordmark"><Logo size={18} /></Link>
                <button type="button" className="btn ghost icon" aria-label={t.searchAndCommands} onClick={() => setPalette("search")}><Search size={18} /></button>
                <AlertsButton count={list.length} onClick={() => setAlertsOpen((o) => !o)} />
                <Link href="/settings" className="btn ghost icon" aria-label={t.nav.settings}><Settings size={18} /></Link>
              </header>
            </>
          )}
          <main className="main" id="main">
            {focusRoom ? children : <Settle id={path}>{children}</Settle>}
          </main>
          {!focusRoom && (
            <nav className="tabbar" aria-label={t.views}>
              {VIEWS.slice(0, 2).map((view) => <Tab key={view.href} view={view} path={path} />)}
              <button type="button" className="add-tab" onClick={() => setPalette("add")} aria-label={t.addTask}>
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

/** The loading screen: the mark, breathing, over the shape of Today. */
function Loading({ label }: { label: string }) {
  return (
    <div className="loading" role="status" aria-label={label}>
      <div className="loading-mark"><LogoMark size={34} /></div>
      <div className="loading-lines" aria-hidden="true">
        <SkeletonLine width="38%" height="0.75rem" />
        <SkeletonLine width="72%" height="1.6rem" />
        <div className="loading-cards"><span className="skeleton" /><span className="skeleton" /><span className="skeleton" /></div>
      </div>
    </div>
  );
}

function Tab({ view, path }: { view: (typeof VIEWS)[number]; path: string }) {
  const t = useT();
  const Icon = view.icon;
  return (
    <Link href={view.href} aria-current={path === view.href ? "page" : undefined}>
      <Icon size={20} aria-hidden="true" />
      {t.nav[view.name]}
    </Link>
  );
}

function AlertsButton({ count, onClick }: { count: number; onClick: () => void }) {
  const t = useT();
  return (
    <button type="button" className="btn ghost icon" aria-label={count ? t.alertCount(count) : t.alerts} onClick={onClick} style={{ position: "relative" }}>
      <Bell size={18} aria-hidden="true" />
      {count > 0 && <span aria-hidden="true" style={{ position: "absolute", top: 6, right: 7, width: 7, height: 7, borderRadius: "50%", background: "var(--urgent)" }} />}
    </button>
  );
}

function Sidebar({ path, dueToday, alertCount, openAlerts }: { path: string; dueToday: number; alertCount: number; openAlerts: () => void }) {
  const { state, now, openPalette, refresh, refreshing } = useApp();
  const t = useT();
  const theme = useTheme();
  const updated = state.updatedAt ? new Date(state.updatedAt) : null;
  const sample = state.feed === "sample" || state.simulated;
  return (
    <aside className="sidebar" aria-label="Aryon">
      <Link href="/" className="wordmark"><Logo size={20} /></Link>
      <button type="button" className="search-trigger" onClick={() => openPalette("search")}>
        <Search size={15} aria-hidden="true" />{t.search}
        <kbd><Command size={11} aria-label="Ctrl or Cmd" /></kbd><kbd>K</kbd>
      </button>
      <nav className="nav-list" aria-label={t.views}>
        {VIEWS.map((view) => {
          const Icon = view.icon;
          return (
            <Link key={view.href} href={view.href} className="nav-link" aria-current={path === view.href ? "page" : undefined}>
              <Icon size={17} aria-hidden="true" />{t.nav[view.name]}
              {view.href === "/" && dueToday > 0 && <span className="count">{dueToday}</span>}
              <kbd className="key" aria-hidden="true">{view.key}</kbd>
            </Link>
          );
        })}
        <button type="button" className="nav-link" style={{ border: 0, background: "none", width: "100%" }} onClick={() => openPalette("add")}>
          <Plus size={17} aria-hidden="true" />{t.newTask}<kbd className="key" aria-hidden="true">N</kbd>
        </button>
      </nav>
      <div className="sidebar-foot">
        <div className="sync" role="status">
          <strong><span className={`dot${sample ? " sample" : ""}`} aria-hidden="true" />{sample ? (state.feed === "sample" ? t.sync.sample : t.sync.simulated) : t.sync.connected}</strong>
          {updated && <span>{refreshing ? t.sync.refreshing : isSameDay(updated, now) ? t.sync.updatedAt(formatTime(updated)) : t.sync.updated(formatDue({ due: state.updatedAt!, allDay: false }))}</span>}
        </div>
        <div className="sidebar-actions">
          <button type="button" className="btn ghost icon" aria-label={t.refreshFromCanvas} onClick={refresh} disabled={refreshing}>
            <RefreshCw size={16} aria-hidden="true" />
          </button>
          <AlertsButton count={alertCount} onClick={openAlerts} />
          <button type="button" className="btn ghost icon" aria-label={t.switchTheme(nextTheme(theme) as "light" | "dark")} onClick={(e) => setTheme(nextTheme(theme), e.currentTarget)}>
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
  const t = useT();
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
      ref={ref} tabIndex={-1} className="alerts-pop" role="dialog" aria-label={t.alerts}
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.18 }}
    >
      <h2>{list.length ? t.attention.some : t.attention.none}</h2>
      {list.map((alert, index) => (
        <motion.button
          key={alert.id} type="button" className="alert" data-kind={alert.kind}
          initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * index, duration: 0.2 }}
          onClick={() => {
            close();
            if (alert.itemId) openTask(alert.itemId, null);
            else router.push("/courses");
          }}
        >
          <Bell size={15} aria-hidden="true" />
          <strong>{alert.title}</strong>
          <span>{alert.detail}{alert.kind !== "absence" && ` · ${alert.course === "Other" ? t.noCourse : alert.course}`}</span>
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
