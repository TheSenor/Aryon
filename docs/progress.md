# Aryon: progress

Status of each story, kept in line with the Backlog tab of the team's Scrum Board.

## Sprint 1

These are the features that we agreed, as developers, to try to build in the first week's sprint planning meeting.

Demo: https://aryon-olive.vercel.app

| Agreed feature | Story | Status | Note |
|---|---|---|---|
| 1. Canvas calendar integration | US-01 | Done | Tested with sample data. In Sprint 2, T-03 read real Canvas data with a personal account. |
| | US-03 | Done | If a link fails, the app explains why and imports nothing. |
| 2. Simple onboarding | US-02 | Done | Three steps explain where to find the Canvas link. |
| | US-04 | Done | Focus opens right after importing. |
| 3. Automatic organization, without duplicates | US-08 | Done | Merges repeated items and sorts them from nearest to farthest. |
| 4. Marking assignments as done | US-09 | Done | Stays after a reload, and can be undone for 6 seconds. |
| 5. Focus view | US-14 | Done | Shows the next unfinished item at the top. Replaced in Sprint 2 by the Focus dashboard (US-48). |
| | US-15 | Done | Lists what's due in the next 72 hours below it. Replaced in Sprint 2 by the top 3 priorities (US-49). |
| 6. Week view | US-18 | Done | Shows the next 7 days with the number of unfinished items. Became a board in Sprint 2 (US-46). |
| 7. By Course view | US-23 | Done | Shows each course's unfinished items. |
| 8. Manual tasks | US-26 | Done | Appear in all three views. |
| 9. Exact dates and times | US-28 | Done | Shows weekday, date and time in the device's time zone. |
| 10. Reminder 24 hours before | US-30 | Not started | Only the [plan](reminder-plan.md) is written. |
| 11. Accounts | US-05 | Not started | Data is saved on the device for now. |
| 12. Mobile-first interface | US-35 | Done | Bottom tab bar and large buttons. |

### Added in Sprint 1

| Story | Status | Note |
|---|---|---|
| US-10: last updated | Done | Can be refreshed by hand, and says that Canvas changes can take up to 24 hours to show. |

## Sprint 2

All merged into `main` on 10 Dec 2026. Julio was off sick, so Cesar finished his remaining stories on 12 Dec on the branch `feature/cesar-julio-tasks`.

| Story | Owner | Status | Note |
|---|---|---|---|
| T-01: Canvas API investigation | Cesar | Done | Courses, assignments, deadlines, submissions, grades and the To Do list can be read with a student token. The quiz list is switched off at ESIC. [Notes](canvas-api.md) |
| T-02: New visual identity | Julio | Done | Marine palette, fonts and rounded cards in light and dark themes. |
| T-03: Canvas proof of concept | Cesar | Done | Reads real Canvas data on your own computer with a personal token; the demo uses simulated data. [Notes](canvas-proof-of-concept.md) |
| T-04: Academic workflow map | Julio, finished by Cesar | Done | [Map](academic-workflow.md) of the six stages of an assignment, updated to the redesign. David reviews it at the Sprint Review. |
| US-37: Calm design, one colour | Julio, finished by Cesar | Done | The blue accent marks only the task to do first: the desk on Today and a "Do first" mark in Week. |
| US-44: Grade tracking | Cesar | Done | Add your own grades; Aryon shows your average with the Canvas grades. |
| US-45: Absence tracker | Cesar | Done | Hours you can still miss per course (20% of 15 weeks). Hours missed are typed in by hand. |
| US-46: Board style Week view | Julio, finished by Cesar | Done | One column per day with task cards, through US-69. |
| US-47: Light and dark mode | Julio, finished by Cesar | Done | The theme choice is remembered and used on every tab. |
| US-48: Dashboard on Today | Julio, finished by Cesar | Done | Today has three labelled blocks: Do next, Exams to study for, and How your courses are going (progress and grade). Focus stays the timer. |
| US-49: Top 3 priorities | Cesar | Done | Only the 3 most urgent tasks, with course, deadline, priority and status. |
| US-50: Task preview | Julio, finished by Cesar | Done | Hover a Week card on a computer to preview its brief, instructions and requirements; tap or click opens the full details. |
| US-51: Course completion percentage | Cesar | Done | Percentage and progress bar per course. |
| US-52: Course colour and icon | Julio, finished by Cesar | Done | The same colour and line icon for each course in every view. No emoji, following the design system. |
| US-53: Upcoming exams | Cesar | Done | Exams in the next 30 days with days left. Canvas has no exam type, so Aryon guesses from quizzes and the title. |
| US-54: Grades from Canvas | Cesar | Done | Course and assignment grades the teacher has released. |

### Redesign (10 Dec 2026)

David approved these features for Sprint 2, and Cesar built them on the branch `feature/cesar-week2-redesign`.

| Story | Owner | Status | Note |
|---|---|---|---|
| T-06: Redesign and design system | Cesar | Done | "Reading Room": calm green with one blue accent, rows instead of cards, light and dark, phone and computer. [DESIGN.md](../DESIGN.md) |
| US-60: Daily briefing | Cesar | Done | A few lines at the top of Today: what's due soon, your heaviest day, exams without study time. |
| US-61: Smart priority with reasons | Cesar | Done | Tasks are ranked by how soon they're due, exams and how busy the day is, and each one says why. |
| US-62: Focus timer | Cesar | Done | Work and rest timer for one task; time spent is saved per task and per day. |
| US-63: Plan the week by dragging | Cesar | Done | Drag a task onto a day in Week, or pick the day from the task. |
| US-64: Command palette | Cesar | Done | Ctrl+K to search, go anywhere, and add tasks in plain words. |
| US-65: Study plan for exams | Cesar | Done | Spreads study sessions over the lightest days before an exam. |
| US-66: Deadline alerts and reminders | Cesar | Done | Alerts inside Aryon, and a browser reminder 24 hours before a deadline if you switch it on. |
| US-67: Task details panel | Cesar | Done | Brief, steps, the day you'll work on it, edit and delete for your own tasks, and a link to Canvas. |
| US-68: Task types with coloured labels | Cesar | Done | Exam, Presentation, Project or Assignment, guessed from the title and changeable in the task details. |
| US-69: Week as a calendar of cards | Cesar | Done | A card per task with course, status, days left and type label. |
| US-70: Visual polish after critique | Cesar | Done | Neutral palette, flat desk, plain headline, compact Monday-start Week, no duplicate exams or tray items. |
| US-71: Phone layout and motion | Cesar | Done | No sideways scroll on phones, swipe-to-close sheet, larger touch targets, tick shown before a task leaves. |
| US-72: App icons with the Aryon logo | Cesar | Done | Browser tab icon, phone icon, share picture and web app manifest, made from Cesar's logo. |
| US-73: Aryon logo and colours in the app | Cesar | Done | Logo in the side menu, phone bar, loading and welcome screens; colours taken from the logo, checked for WCAG AA in light and dark. |
| US-74: Task cards and task workspace | Cesar | Done | Up to five cards on Today; each opens a full task view with brief, notes, steps, Open in Canvas and Mark as done. |
| US-75: Animations and a small celebration | Cesar | Done | Smooth cards and screens, a loading screen, confetti on Done; all off with reduced motion. |
| US-76: English and Spanish | Cesar | Done | Language picked in Settings or on the welcome screen and remembered; quick add understands Spanish dates. |
| US-77: Center peek for tasks | Cesar | Done | Every task opens in a small centered card over a blurred page, on every screen size, growing out of what was clicked. |
| US-78: Connect to Canvas by itself on my computer | Cesar | Done | With a token in `.env.local`, Aryon loads the real Canvas assignments on localhost without a button, and refreshes old data. |

The redesign also covers some older stories from the Later list: US-56, US-57, US-21, US-27, US-20, US-13 and US-07.
