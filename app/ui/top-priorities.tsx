"use client";

import Link from "next/link";
import { isExam } from "../../lib/exams.ts";
import { dueIn, topPriorities } from "../../lib/priorities.ts";
import type { Ranked } from "../../lib/priorities.ts";
import { CanvasLink, DoneButton, Due } from "./item-row.tsx";
import { useApp } from "./shell.tsx";

/** "Due tonight", "Due tomorrow", or "Overdue": how soon, in words. */
function When({ item, status }: Pick<Ranked, "item" | "status">) {
  const { now } = useApp();
  return <>{status === "Overdue" ? "Overdue" : dueIn(item, now)}</>;
}

/**
 * The status and the priority as one quiet line ("To do · High priority"),
 * led by how soon it's due when the chip above doesn't already say it.
 */
function Meta({ item, priority, status, withWhen = true }: Ranked & { withWhen?: boolean }) {
  return (
    <p className="meta">
      {withWhen && <><span><When item={item} status={status} /></span> · </>}
      {isExam(item) && <><b>Exam</b> · </>}
      {status === "Overdue" ? null : <><span>{status}</span> · </>}
      <span>{priority} priority</span>
    </p>
  );
}

/**
 * US-49: the 3 most urgent tasks, so Focus never shows the whole pile.
 * No accent colour: the first task carries a solid ink chip saying how soon
 * it's due, and near deadlines are set in bold (US-37 keeps the screen calm).
 * A standalone block, ready to move into Julio's Focus dashboard (US-48).
 */
export function TopPriorities() {
  const { items, now } = useApp();
  const [first, ...rest] = topPriorities(items, now.getTime());

  return (
    <section className="top" aria-labelledby="top-title">
      <h2 id="top-title" className="section">Your top 3</h2>
      {first ? (
        <ol>
          <li className="next">
            <p className="course">{first.item.course}</p>
            <h3>{first.item.title}</h3>
            <p className="when"><When {...first} /></p>
            <Due item={first.item} />
            <Meta {...first} withWhen={false} />
            <div className="actions"><DoneButton item={first.item} /><CanvasLink item={first.item} /></div>
          </li>
          {rest.map((ranked, i) => (
            <li key={ranked.item.id} className="row">
              <span className="rank" aria-hidden="true">{i + 2}</span>
              <div>
                <p className="course">{ranked.item.course}</p>
                <p className="name">{ranked.item.title}</p>
                <Due item={ranked.item} />
                <Meta {...ranked} />
                <CanvasLink item={ranked.item} />
              </div>
              <DoneButton item={ranked.item} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty">Nothing is due. Enjoy the break.</p>
      )}
      <p className="more"><Link href="/week">See your whole week</Link></p>
    </section>
  );
}
