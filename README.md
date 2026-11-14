# The Aryon Project (Name TBD)

An academic coordination layer for university students: every deadline, exam and project from every app (Canvas, Google Classroom, Outlook, syllabi) in one calm, mobile-first view.

## Problem

Academic information is scattered across LMS platforms, syllabi, email and other tools. Students hunt for what is due, copy deadlines by hand, and still miss things. Canvas's to-do list and calendar feeds are unreliable, and general tools (Notion, Todoist, Google Calendar) need heavy manual setup and don't stay in sync.

## MVP scope (from the feature brainstorm)

- **Connect:** Canvas LMS sync, Google Classroom sync, Outlook / Microsoft 365 calendar
- **Dashboard:** one calendar for all classes, "This week" overview, exam countdowns, attendance per class
- **Tasks:** one to-do list across all apps, sort by due date and priority, add your own tasks
- **Reminders:** push and email reminders, alert when a due date changes

Later: Moodle / Blackboard / Brightspace, syllabus PDF import, workload heatmap, grades, write-back to the LMS, study time blocking, morning digest, clash warnings, mobile widgets, AI study planner, group projects, iCal export, themes.

## Design direction

- Home is a ranked **Focus** view (next 48–72 hours), not a widget dashboard
- Calm, premium, spacious; one accent colour for urgency, muted course colours
- Mobile-first, low-friction loop: open, see, act
- Always show where an item came from (Canvas, syllabus, ...)

## Open questions

- Students only, or teachers too?
- Web first or mobile first?
- Read-only sync, or write back to the LMS?
- Free, freemium or school licence?
