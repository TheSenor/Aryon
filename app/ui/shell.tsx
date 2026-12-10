"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { topPriorities } from "../../lib/priorities.ts";
import type { State } from "../../lib/store.ts";
import type { Item } from "../../lib/items.ts";
import { setDone, useStore } from "../../lib/store.ts";
import { AddTask } from "./add-task.tsx";
import { ImportScreen } from "./import-screen.tsx";

const TABS = [
  { href: "/", label: "Focus", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" },
  { href: "/week", label: "Week", icon: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4" },
  { href: "/courses", label: "Courses", icon: "M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Zm0 0v14" },
];

type AppData = {
  items: Item[];
  allItems: Item[];
  courseOrder: string[];
  courseGrades: State["courseGrades"];
  urgentId?: string;
  now: Date;
  finish: (item: Item) => void;
};
const Data = createContext<AppData | null>(null);

/** items retains the unfinished list for existing views. allItems includes completed work. */
export const useApp = () => useContext(Data)!;

export function Shell({ children }: { children: ReactNode }) {
  const state = useStore();
  const path = usePathname();
  const [now, setNow] = useState(() => new Date());
  const [finished, setFinished] = useState<Item | null>(null);

  // Keeps "next 72 hours" and "today" right while the app stays open.
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => setFinished(null), 6_000);
    return () => clearTimeout(timer);
  }, [finished]);

  if (!state) return null;
  if (!state.feed || path === "/import") return <ImportScreen canGoBack={!!state.feed} />;

  const finish = (item: Item) => {
    setDone(item.id, true);
    setFinished(item);
  };
  const undo = () => {
    if (finished) setDone(finished.id, false);
    setFinished(null);
  };

  const items = state.items.filter(item => !item.done);
  const urgentId = topPriorities(items, now.getTime(), 1)[0]?.item.id;
  return (
    <Data value={{ items, allItems: state.items, courseOrder: state.courseOrder, courseGrades: state.courseGrades, urgentId, now, finish }}>
      <main className={path === "/week" ? "week-layout" : undefined}>{children}</main>
      <div className="toast" role="status">
        {finished && <p><span>Done: {finished.title}</span><button onClick={undo}>Undo</button></p>}
      </div>
      <nav className="tabs" aria-label="Views">
        {TABS.map((tab) => (
          <Link key={tab.href} href={tab.href} aria-current={path === tab.href ? "page" : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={tab.icon} /></svg>
            {tab.label}
          </Link>
        ))}
        <AddTask courses={[...new Set(state.items.map((item) => item.course))].sort()} />
      </nav>
    </Data>
  );
}
