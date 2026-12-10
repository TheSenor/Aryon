"use client";

import type { CSSProperties } from "react";
import { courseIdentity } from "../../lib/course-identity.ts";
import { useApp } from "./shell.tsx";

export function CourseBadge({ course }: { course: string }) {
  const { courseOrder } = useApp();
  const identity = courseIdentity(Math.max(0, courseOrder.indexOf(course)));
  return (
    <span className="course-badge" style={{ "--course-hue": identity.hue } as CSSProperties}>
      <span aria-hidden="true">{identity.emoji}</span>
      <span>{course}</span>
    </span>
  );
}
