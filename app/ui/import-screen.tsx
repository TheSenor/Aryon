"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { importFeed } from "../../lib/store.ts";

export function ImportScreen({ canGoBack }: { canGoBack: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | false>(false);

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
    run(String(new FormData(event.currentTarget).get("feed")).trim());
  }

  return (
    <main className="start">
      <p className="wordmark">Aryon</p>
      <h1>Your Canvas deadlines, most urgent first</h1>
      <form onSubmit={submit} noValidate>
        <label>
          Canvas calendar feed link
          <input
            name="feed" type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false}
            placeholder="https://"
            aria-invalid={!!error} aria-describedby={error ? "import-error" : undefined}
          />
        </label>
        <details className="help">
          <summary>Where do I find my link?</summary>
          <ol>
            <li>Open Canvas in a browser, not the app, and go to <b>Calendar</b>.</li>
            <li>Choose <b>Calendar Feed</b>, below the list of calendars.</li>
            <li>Copy the link and paste it here.</li>
          </ol>
        </details>
        {error && <p id="import-error" className="error" role="alert">{error}</p>}
        <button className="primary" disabled={!!busy}>{busy && busy !== "sample" && busy !== "canvas-api" ? "Importing…" : "Import"}</button>
        <button type="button" disabled={!!busy} onClick={() => run("sample")}>Try with sample data</button>
        <button type="button" disabled={!!busy} onClick={() => run("canvas-api")}>
          {busy === "canvas-api" ? "Reading Canvas… (about 10 seconds)" : "Try the Canvas connection (test)"}
        </button>
        <p className="foot">The test adds grades and what you’ve handed in. It reads your own Canvas only on your computer, with a token in .env.local; otherwise it uses simulated data.</p>
      </form>
      {canGoBack && <p className="foot"><Link href="/">Back to Focus</Link></p>}
    </main>
  );
}
