"use client";

import Link from "next/link";
import { dueIn, topPriorities } from "../../lib/priorities.ts";
import type { Ranked } from "../../lib/priorities.ts";
import { CanvasLink, DoneButton, Due } from "./item-row.tsx";
import { useApp } from "./shell.tsx";

/**
 * How soon, the priority and the status, as one quiet line:
 * "Due tonight · High priority · To do". Words carry the meaning, not colour;
 * only late work is set in bold.
 */
function Meta({ item, priority, status }: Ranked) {
  const { now } = useApp();
  return (
    <p className="meta">
      {status === "Overdue"
        ? <strong>Overdue</strong>
        : <><span>{dueIn(item, now)}</span> · <span>{status}</span></>}
      {" · "}<span>{priority} priority</span>
    </p>
  );
}

/**
 * US-49: the 3 most urgent tasks, so Focus never shows the whole pile.
 * The urgent colour appears once at most: on the first task's deadline (US-37).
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
            <Due item={first.item} />
            <Meta {...first} />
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
