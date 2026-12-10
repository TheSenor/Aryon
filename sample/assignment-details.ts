import type { ImportedItem } from "../lib/items.ts";

// Fictional API-style fields for the sample calendar. Never enrich a personal feed with these.
const details: Record<string, Partial<Pick<ImportedItem, "instructions" | "submissionRequirements" | "grade" | "isExam" | "completed">>> = {
  "event-assignment-101": {
    instructions: "Choose an industry and describe one example for each of the five forces.",
    submissionRequirements: "Upload one PDF, up to 500 words.",
  },
  "event-assignment-104": {
    submissionRequirements: "Upload the report and your analysis notebook.",
  },
  "event-assignment-106": { isExam: true },
  "event-assignment-113": { grade: "8 / 10", completed: true },
};

export function sampleImport(items: ImportedItem[]) {
  return {
    items: items.map(item => ({ ...item, ...details[item.id] })),
    courseGrades: [{ course: "Marketing Plan", grade: "80%" }],
  };
}
