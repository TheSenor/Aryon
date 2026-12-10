"use client";

import { formatDue } from "../lib/dates.ts";
import { upcomingExams } from "../lib/exams.ts";
import { dueIn } from "../lib/priorities.ts";
import { courseProgress } from "../lib/progress.ts";
import { CourseBadge } from "./ui/course-badge.tsx";
import { ProgressCard } from "./ui/course-progress.tsx";
import { Refresh } from "./ui/refresh.tsx";
import { useApp } from "./ui/shell.tsx";
import { TopPriorities } from "./ui/top-priorities.tsx";

export default function Focus() {
  const { allItems, courseGrades, now } = useApp();
  const exams = upcomingExams(allItems, now.getTime());
  const progress = courseProgress(allItems);
  return (
    <>
      <h1>Focus</h1>
      <section className="focus-block" aria-labelledby="exams-title">
        <h2 className="section" id="exams-title">Upcoming exams</h2>
        {exams.length ? (
          <ul className="exam-list">
            {exams.map(item => (
              <li key={item.id}>
                <CourseBadge course={item.course} />
                <h3>{item.title}</h3>
                <p>{dueIn(item, now)} · <time dateTime={item.due}>{formatDue(item)}</time></p>
              </li>
            ))}
          </ul>
        ) : <p className="empty">No upcoming exams in your calendar.</p>}
      </section>
      <TopPriorities />
      <section className="focus-block" aria-labelledby="progress-title">
        <h2 className="section" id="progress-title">Course progress &amp; grades</h2>
        {progress.length === 0 && <p className="empty">Import Canvas assignments to see course progress.</p>}
        {progress.map(summary => {
          const grade = courseGrades.find(entry => entry.course === summary.course)?.grade;
          const graded = allItems.filter(item => item.course === summary.course && item.grade != null);
          return (
            <article key={summary.course} className="course-summary">
              <h3><CourseBadge course={summary.course} /></h3>
              <ProgressCard progress={summary} />
              {grade != null && <p>Course grade <strong>{grade}</strong></p>}
              {graded.length > 0 && (
                <details className="grade-list">
                  <summary>Assignment grades ({graded.length})</summary>
                  <ul>{graded.map(item => <li key={item.id}><span>{item.title}</span><strong>{item.grade}</strong></li>)}</ul>
                </details>
              )}
            </article>
          );
        })}
        {progress.length > 0 && courseGrades.length === 0 && !allItems.some(item => item.grade != null) &&
          <p className="grade-note">Canvas calendar feeds do not include grades.</p>}
      </section>
      <Refresh />
    </>
  );
}
