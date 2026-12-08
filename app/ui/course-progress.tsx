import type { CourseProgress } from "../../lib/progress.ts";

/** US-51: a frosted card at the top of an open course, showing how much of it is done. */
export function ProgressCard({ progress: { course, done, total, percent } }: { progress: CourseProgress }) {
  return (
    <div className="progress-card">
      <p className="percent">{percent}<span>%</span></p>
      <div className="bar" role="progressbar" aria-label={`${course} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="course">{done} of {total} {total === 1 ? "assignment" : "assignments"} completed</p>
    </div>
  );
}
