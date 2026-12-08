"use client";

import { HOUR } from "../lib/dates.ts";
import { dueTime } from "../lib/items.ts";
import { CourseProgress } from "./ui/course-progress.tsx";
import { CanvasLink, DoneButton, Due, ItemRow } from "./ui/item-row.tsx";
import { Refresh } from "./ui/refresh.tsx";
import { useApp } from "./ui/shell.tsx";

export default function Focus() {
  const { items, now } = useApp();
  const upcoming = items.filter((item) => dueTime(item) >= now.getTime());
  const soon = upcoming.filter((item) => dueTime(item) <= now.getTime() + 72 * HOUR);
  const next = upcoming[0];
  const rest = soon.slice(1);

  return (
    <>
      <h1>Focus</h1>
      {next && (
        <section className="next" aria-labelledby="next">
          <p className="course">{next.course}</p>
          <h2 id="next">{next.title}</h2>
          <Due item={next} />
          <div className="actions"><DoneButton item={next} /><CanvasLink item={next} /></div>
        </section>
      )}
      <section>
        <h2 className="section">Next 72 hours</h2>
        {rest.length > 0
          ? <ul>{rest.map((item) => <ItemRow key={item.id} item={item} />)}</ul>
          : <p className="empty">{soon.length ? "Nothing else is due." : "Nothing is due. Enjoy the break."}</p>}
      </section>
      <CourseProgress />
      <Refresh />
    </>
  );
}
