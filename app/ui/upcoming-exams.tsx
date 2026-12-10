"use client";

import { formatDue } from "../../lib/dates.ts";
import { coursesToStudy, daysLeftLabel, upcomingExams } from "../../lib/exams.ts";
import { CourseBadge } from "./course-badge.tsx";
import { useApp } from "./shell.tsx";

/**
 * US-53: exams in the next 30 days, nearest first, and which courses need
 * study time. A standalone block, ready to move into Julio's Focus dashboard (US-48).
 */
export function UpcomingExams() {
  const { items, now } = useApp();
  const exams = upcomingExams(items, now.getTime());
  const courses = coursesToStudy(exams);

  return (
    <section className="exams focus-block" aria-labelledby="exams-title">
      <h2 id="exams-title" className="section">Upcoming exams</h2>
      {courses.length > 0 ? <p className="study">Study for <b>{courses.join(", ")}</b></p>
        : <p className="empty">No upcoming exams in the next 30 days.</p>}
      <ul className="exam-list">
        {exams.map(({ item, daysLeft }) => (
          <li key={item.id}>
            <CourseBadge course={item.course} />
            <h3>{item.title}</h3>
            <p>{daysLeftLabel(daysLeft)} · <time dateTime={item.due}>{formatDue(item)}</time></p>
          </li>
        ))}
      </ul>
    </section>
  );
}
