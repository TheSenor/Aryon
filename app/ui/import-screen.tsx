"use client";

import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { importFeed } from "../../lib/store.ts";
import { Mark } from "./shell.tsx";

/** The way in: one clear path (paste your Canvas link), sample data as the quiet alternative. */
export function ImportScreen({ canGoBack }: { canGoBack: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | false>(false);
  // The Canvas API test reads a token from the developer's own machine, so it is only offered there.
  const [local, setLocal] = useState(false);
  useEffect(() => setLocal(["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)), []);

  async function run(feed: string) {
    setBusy(feed);
    setError(null);
    const problem = await importFeed(feed);
    setBusy(false);
    if (problem) setError(problem);
    else router.push("/");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const feed = String(new FormData(event.currentTarget).get("feed")).trim();
    if (!feed) {
      setError("Paste your Canvas calendar feed link first.");
      return;
    }
    run(feed);
  }

  return (
    <main className="start">
      <div className="start-card">
        <p className="wordmark"><Mark />Aryon</p>
        <div style={{ display: "grid", gap: "0.75rem" }}>
          <h1>Every Canvas deadline, in the order you should do them.</h1>
          <p className="lede">Paste your calendar link once. Aryon ranks your work, plans your week and keeps it all on this device.</p>
        </div>
        <form onSubmit={submit} noValidate>
          <label className="field">
            Canvas calendar feed link
            <input
              name="feed" type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false}
              placeholder="https://yourschool.instructure.com/feeds/calendars/…"
              aria-invalid={!!error} aria-describedby={error ? "import-error" : "import-help"}
            />
          </label>
          <details className="help" id="import-help">
            <summary>Where do I find my link?</summary>
            <ol>
              <li>Open Canvas in a browser, not the app, and go to <b>Calendar</b>.</li>
              <li>Choose <b>Calendar Feed</b>, below the list of calendars.</li>
              <li>Copy the link and paste it here.</li>
            </ol>
          </details>
          {error && <p id="import-error" className="error" role="alert"><AlertCircle size={16} aria-hidden="true" />{error}</p>}
          <button className="btn primary" style={{ minHeight: "2.75rem" }} disabled={!!busy}>
            {busy && busy !== "sample" && busy !== "canvas-api" ? "Importing…" : "Import my deadlines"}
          </button>
          <div className="or">
            <span>No link at hand?</span>
            <button type="button" className="link-btn" disabled={!!busy} onClick={() => run("sample")}>
              {busy === "sample" ? "Loading sample…" : "Try it with sample data"}
            </button>
          </div>
          {local && (
            <p className="note">
              Developer test:{" "}
              <button type="button" className="link-btn" disabled={!!busy} onClick={() => run("canvas-api")}>
                {busy === "canvas-api" ? "Reading Canvas… (about 10 seconds)" : "use the Canvas connection"}
              </button>
            </p>
          )}
          <p className="note">Your link is private. Aryon only stores it in this browser.</p>
        </form>
        {canGoBack && <p className="note"><Link href="/">Back to Today</Link></p>}
      </div>
    </main>
  );
}
