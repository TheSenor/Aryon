import { formatPercent } from "../../lib/grades.ts";
import type { CourseProgress } from "../../lib/progress.ts";

/**
 * US-54: the course's current grade in Canvas. Nothing at all for a calendar
 * link, which carries no grades; a plain note while the teacher hides it.
 */
export function CourseGradeLine({ grade }: { grade?: number | null }) {
  if (grade === undefined) return null;
  return (
    <p className="grade">
      {grade === null ? <span className="course">Course grade not released yet</span> : <>Course grade <b>{formatPercent(grade)}</b></>}
    </p>
  );
}

/** US-51: a frosted card at the top of an open course, showing how much of it is done. */
export function ProgressCard({ progress: { course, done, total, percent }, grade }: { progress: CourseProgress; grade?: number | null }) {
  return (
    <div className="progress-card">
      <p className="percent">{percent}<span>%</span></p>
      <div className="bar" role="progressbar" aria-label={`${course} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="course">{done} of {total} {total === 1 ? "assignment" : "assignments"} completed</p>
      <CourseGradeLine grade={grade} />
    </div>
  );
}
