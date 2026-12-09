"use client";

import { formatDue } from "../../lib/dates.ts";
import { coursesToStudy, daysLeftLabel, upcomingExams } from "../../lib/exams.ts";
import { useApp } from "./shell.tsx";

/**
 * US-53: exams in the next 30 days, nearest first, and which courses need
 * study time. A standalone block, ready to move into Julio's Focus dashboard (US-48).
 */
export function UpcomingExams() {
  const { items, now } = useApp();
  const exams = upcomingExams(items, now.getTime());
  if (exams.length === 0) return null;
  const courses = coursesToStudy(exams);

  return (
    <section className="exams" aria-labelledby="exams-title">
      <h2 id="exams-title" className="section">Upcoming exams</h2>
      <p className="study">Study for <b>{courses.join(", ")}</b></p>
      <ul>
        {exams.map(({ item, daysLeft }) => (
          <li key={item.id} className="row">
            <p className="left" data-soon={daysLeft <= 3}>{daysLeftLabel(daysLeft)}</p>
            <div>
              <p className="name">{item.title}</p>
              <p className="course">{item.course}</p>
              <span className="due">{formatDue(item)}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
