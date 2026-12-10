"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDue, formatTime, isSameDay } from "../../lib/dates.ts";
import { importFeed, useStore } from "../../lib/store.ts";
import { useApp } from "./shell.tsx";

export function Refresh() {
  const state = useStore();
  const { now } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!state?.feed || !state.updatedAt) return null;
  const { feed, updatedAt, simulated, notice } = state;
  const date = new Date(updatedAt);

  async function refresh() {
    setBusy(true);
    setError(await importFeed(feed));
    setBusy(false);
  }

  return (
    <section className="refresh">
      <div>
        <p role="status">
          {busy ? "Refreshing…" : `Updated ${isSameDay(date, now) ? `at ${formatTime(date)}` : formatDue({ due: updatedAt, allDay: false })}`}
        </p>
        <button onClick={refresh} disabled={busy}>Refresh</button>
      </div>
      {error && <p className="error" role="alert">{error} Your saved items are still here.</p>}
      <p>
        {feed === "canvas-api"
          ? simulated ? notice ?? "This is simulated Canvas data." : "Read straight from Canvas, so changes show as soon as you refresh."
          : <>{feed === "sample" && "This is sample data. "}Changes in Canvas can take up to 24 hours to show here.</>}
      </p>
      <Link href="/import">{feed === "sample" || simulated ? "Import your Canvas link" : "Import a different Canvas link"}</Link>
    </section>
  );
}
