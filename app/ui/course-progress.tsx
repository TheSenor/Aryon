import { formatPercent } from "../../lib/grades.ts";
import type { CourseProgress } from "../../lib/progress.ts";
import { Meter } from "./meter.tsx";

/** US-51 and US-54: the course's progress and its Canvas grade, side by side, with no boxes. */
export function CourseOverview({ course, progress, grade }: { course: string; progress?: CourseProgress; grade?: number | null }) {
  if (!progress && grade === undefined) return null;
  return (
    <div className="glance">
      {progress && (
        <div className="stat">
          <p className="stat-label">Done</p>
          <p className="stat-value">{progress.percent}<span>%</span></p>
          <Meter value={progress.percent} label={`${course} progress`} />
          <p className="stat-note">{progress.done} of {progress.total} {progress.total === 1 ? "assignment" : "assignments"} completed</p>
        </div>
      )}
      {grade !== undefined && (
        <div className="stat">
          <p className="stat-label">Course grade</p>
          {grade === null
            ? <p className="stat-note">Not released yet</p>
            : <p className="stat-value">{formatPercent(grade)}</p>}
        </div>
      )}
    </div>
  );
}
