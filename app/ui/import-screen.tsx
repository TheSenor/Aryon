"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { importFeed } from "../../lib/store.ts";

export function ImportScreen({ canGoBack }: { canGoBack: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(feed: string) {
    setBusy(true);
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
        {error && <p id="import-error" className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? "Importing…" : "Import"}</button>
        <button type="button" disabled={busy} onClick={() => run("sample")}>Try with sample data</button>
      </form>
      {canGoBack && <p className="foot"><Link href="/">Back to Focus</Link></p>}
    </main>
  );
}
