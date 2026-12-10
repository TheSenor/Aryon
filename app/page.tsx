"use client";

import { Refresh } from "./ui/refresh.tsx";
import { TopPriorities } from "./ui/top-priorities.tsx";
import { UpcomingExams } from "./ui/upcoming-exams.tsx";

export default function Focus() {
  return (
    <>
      <h1>Focus</h1>
      <TopPriorities />
      <UpcomingExams />
      <Refresh />
    </>
  );
}
