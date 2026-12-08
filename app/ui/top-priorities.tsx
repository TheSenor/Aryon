"use client";

import Link from "next/link";
import { topPriorities } from "../../lib/priorities.ts";
import type { Ranked } from "../../lib/priorities.ts";
import { CanvasLink, DoneButton, Due } from "./item-row.tsx";
import { useApp } from "./shell.tsx";

/** Priority and status, side by side. Only High uses the urgent colour. */
function Tags({ priority, status }: Pick<Ranked, "priority" | "status">) {
  return (
    <p className="tags">
      <span className="tag" data-priority={priority}>{priority} priority</span>
      <span className="tag">{status}</span>
    </p>
  );
}

/**
 * US-49: the 3 most urgent tasks, so Focus never shows the whole pile.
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
            <Tags {...first} />
            <div className="actions"><DoneButton item={first.item} /><CanvasLink item={first.item} /></div>
          </li>
          {rest.map(({ item, ...tags }, i) => (
            <li key={item.id} className="row">
              <span className="rank" aria-hidden="true">{i + 2}</span>
              <div>
                <p className="name">{item.title}</p>
                <p className="course">{item.course}</p>
                <Due item={item} />
                <Tags {...tags} />
                <CanvasLink item={item} />
              </div>
              <DoneButton item={item} />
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
