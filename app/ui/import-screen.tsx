"use client";

import { AlertCircle, CalendarDays, CheckCircle2, ListChecks, TrendingUp } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { LANGS, setLang } from "../../lib/i18n.ts";
import { useLang, useT } from "./lang.tsx";
import { importFeed } from "../../lib/store.ts";
import { LogoStacked } from "./brand.tsx";

const POINT_ICONS = [ListChecks, CalendarDays, TrendingUp];

/**
 * The way in: what Aryon does in one sentence, one clear path (paste your Canvas
 * link), sample data as the quiet alternative. Canvas is the source, not the product.
 */
export function ImportScreen({ canGoBack }: { canGoBack: boolean }) {
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  const reduce = useReducedMotion();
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
      setError(t.start.pasteFirst);
      return;
    }
    run(feed);
  }

  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <main className="start">
      <div className="start-lang segmented" role="group" aria-label={t.settingsPage.language}>
        {LANGS.map(({ value, label }) => (
          <button key={value} type="button" lang={value} aria-pressed={lang === value} onClick={() => setLang(value)}>{label}</button>
        ))}
      </div>
      <div className="start-card">
        <motion.div className="start-logo" {...rise(0)}><LogoStacked width={96} /></motion.div>
        <motion.div style={{ display: "grid", gap: "0.75rem" }} {...rise(0.06)}>
          <h1>{t.start.title}</h1>
          <p className="lede">{t.start.lede}</p>
        </motion.div>
        <motion.ul className="start-points" {...rise(0.12)}>
          {t.start.points.map((point, i) => {
            const Icon = POINT_ICONS[i] ?? CheckCircle2;
            return <li key={point}><Icon size={16} aria-hidden="true" />{point}</li>;
          })}
        </motion.ul>
        <motion.form onSubmit={submit} noValidate {...rise(0.18)}>
          <label className="field">
            {t.start.feedLabel}
            <input
              name="feed" type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false}
              placeholder="https://yourschool.instructure.com/feeds/calendars/…"
              aria-invalid={!!error} aria-describedby={error ? "import-error" : "import-help"}
            />
          </label>
          <details className="help" id="import-help">
            <summary>{t.start.whereLink}</summary>
            <ol>
              <li>{t.start.step1("§")
                .split("§").flatMap((part, i) => (i ? [<b key={i}>{t.start.calendar}</b>, part] : [part]))}</li>
              <li>{t.start.step2("§")
                .split("§").flatMap((part, i) => (i ? [<b key={i}>{t.start.calendarFeed}</b>, part] : [part]))}</li>
              <li>{t.start.step3}</li>
            </ol>
          </details>
          {error && <p id="import-error" className="error" role="alert"><AlertCircle size={16} aria-hidden="true" />{error}</p>}
          <button className="btn primary" style={{ minHeight: "2.75rem" }} disabled={!!busy}>
            {busy && busy !== "sample" && busy !== "canvas-api" ? <><span className="spinner" aria-hidden="true" />{t.start.importing}</> : t.start.import}
          </button>
          <div className="or">
            <span>{t.start.noLink}</span>
            <button type="button" className="link-btn" disabled={!!busy} onClick={() => run("sample")}>
              {busy === "sample" ? t.start.loadingSample : t.start.trySample}
            </button>
          </div>
          {local && (
            <p className="note">
              {t.start.devTest}{" "}
              <button type="button" className="link-btn" disabled={!!busy} onClick={() => run("canvas-api")}>
                {busy === "canvas-api" ? t.start.readingCanvas : t.start.useApi}
              </button>
            </p>
          )}
          <p className="note">{t.start.private} {t.start.worksWith}</p>
        </motion.form>
        {canGoBack && <p className="note"><Link href="/">{t.start.back}</Link></p>}
      </div>
    </main>
  );
}
