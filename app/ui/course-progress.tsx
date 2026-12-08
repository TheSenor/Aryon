"use client";

import { courseProgress } from "../../lib/progress.ts";
import { useStore } from "../../lib/store.ts";

/** US-51: the share of each course's assignments marked done. A block of its own, so the Focus dashboard (US-48) can place it. */
export function CourseProgress() {
  const state = useStore();
  const courses = courseProgress(state?.items ?? []);
  if (courses.length === 0) return null;
  return (
    <section aria-labelledby="progress">
      <h2 id="progress" className="section">Course progress</h2>
      <ul>
        {courses.map(({ course, done, total, percent }) => (
          <li key={course} className="progress">
            <p><span className="name">{course}</span><span className="percent">{percent}%</span></p>
            <div className="bar" role="progressbar" aria-label={course} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
              <span style={{ width: `${percent}%` }} />
            </div>
            <p className="course">{done} of {total} {total === 1 ? "assignment" : "assignments"} completed</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
