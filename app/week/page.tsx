"use client";

import { isSameDay, month, nextSevenDays, weekday } from "../../lib/dates.ts";
import { ItemRow } from "../ui/item-row.tsx";
import { useApp } from "../ui/shell.tsx";

export default function Week() {
  const { items, now } = useApp();
  return (
    <>
      <h1>Week</h1>
      {nextSevenDays(now).map((date, index) => {
        const due = items.filter((item) => isSameDay(new Date(item.due), date));
        return (
          <section className="day" key={date.toDateString()}>
            <h2>
              <span className="number">{date.getDate()}</span> <span>{month(date)}</span>
              <span className="weekday">{index ? weekday(date) : "Today"}</span>
            </h2>
            <div>
              <p className="count" data-empty={!due.length}>{due.length} due</p>
              <ul>{due.map((item) => <ItemRow key={item.id} item={item} />)}</ul>
            </div>
          </section>
        );
      })}
    </>
  );
}
