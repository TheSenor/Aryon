"use client";

import { Refresh } from "./ui/refresh.tsx";
import { TopPriorities } from "./ui/top-priorities.tsx";

export default function Focus() {
  return (
    <>
      <h1>Focus</h1>
      <TopPriorities />
      <Refresh />
    </>
  );
}
