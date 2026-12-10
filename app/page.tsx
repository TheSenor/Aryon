"use client";

import { courseGrade, formatScore, gradedWork } from "../lib/grades.ts";
import { courseProgress } from "../lib/progress.ts";
import { CourseBadge } from "./ui/course-badge.tsx";
import { CourseOverview } from "./ui/course-progress.tsx";
import { Refresh } from "./ui/refresh.tsx";
import { useApp } from "./ui/shell.tsx";
import { TopPriorities } from "./ui/top-priorities.tsx";
import { UpcomingExams } from "./ui/upcoming-exams.tsx";

export default function Focus() {
  const { allItems, courseGrades, courseOrder } = useApp();
  const progress = new Map(courseProgress(allItems).map(summary => [summary.course, summary]));
  const names = courseOrder.filter(course => progress.has(course) || courseGrade(courseGrades, course) !== undefined);
  return (
    <>
      <h1>Focus</h1>
      <UpcomingExams />
      <TopPriorities />
      <section className="focus-block" aria-labelledby="progress-title">
        <h2 className="section" id="progress-title">Course progress &amp; grades</h2>
        {!names.length && <p className="empty">Import Canvas assignments to see course progress.</p>}
        {names.map(course => {
          const graded = gradedWork(allItems, course);
          return (
            <article key={course} className="course-summary">
              <h3><CourseBadge course={course} /></h3>
              <CourseOverview course={course} progress={progress.get(course)} grade={courseGrade(courseGrades, course)} />
              {graded.length > 0 && (
                <details className="grade-list">
                  <summary>Assignment grades ({graded.length})</summary>
                  <ul>{graded.map(item => <li key={item.id}><span>{item.title}</span><strong>{formatScore(item.grade!)}</strong></li>)}</ul>
                </details>
              )}
            </article>
          );
        })}
        {names.length > 0 && courseGrades.length === 0 && !allItems.some(item => item.grade) &&
          <p className="grade-note">Canvas calendar feeds do not include grades.</p>}
      </section>
      <Refresh />
    </>
  );
}
