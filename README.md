# The Aryon Project (Name TBD)

A simple layer on top of Canvas LMS for university students: every Canvas deadline in one calm, mobile-first view.

## Problem

Academic information is scattered across Canvas courses, calendars and assignments. Students hunt for what is due, copy deadlines by hand, and still miss things. Canvas's to-do list and calendar feeds are unreliable, and general tools (Notion, Todoist, Google Calendar) need heavy manual setup and don't stay in sync.

## MVP scope

Aryon works with Canvas LMS only for now. These are the features we agreed, as developers, to try to build in the first week's sprint meeting:

1. Canvas calendar integration
2. Simple onboarding
3. Automatic organization, without duplicates
4. Marking assignments as done
5. Focus view: the next 72 hours
6. Week view: the next seven days
7. By Course view
8. Manual tasks
9. Exact dates and times
10. One reminder 24 hours before each deadline
11. Accounts
12. Mobile-first interface

See [Sprint 1 progress](docs/progress.md) for the status of each one. The [academic workflow map](docs/academic-workflow.md) connects the Sprint 2 views to the six stages of an assignment.

## Design direction

- **Focus** brings together upcoming exams, the top three unfinished priorities and course progress with available grades
- Calm, premium, spacious; one accent colour for urgency, muted course colours
- Mobile-first, low-friction loop: open, see, act
- Always show where an item came from (Canvas or added by hand)

## Open questions

- Students only, or teachers too?
- Web first or mobile first?
- Read-only sync, or write back to Canvas?
- Free, freemium or school licence?

## The app

Live demo: https://aryon-olive.vercel.app

A Next.js app that imports a Canvas calendar feed and shows what's due in three views: Focus, Week and Courses.

```
npm install
npm run dev     # http://127.0.0.1:3000
npm test
```

| Part | Where |
|---|---|
| Fetching and reading the Canvas feed | `lib/feed.ts`, `app/api/import` |
| Canvas API test connection and simulated data (T-03) | `lib/canvas.ts`, [notes](docs/canvas-proof-of-concept.md) |
| Grades (US-54) and exams (US-53) | `lib/grades.ts`, `lib/exams.ts` |
| Duplicates and ordering | `lib/items.ts` |
| Saved data (on the device) | `lib/store.ts` |
| Screens | `app/` |
| Sample calendar, moved to today's date | `sample/canvas.ics` |

A Canvas feed link contains a private token. Never commit one.

An earlier version that used a Canvas access token is on the local branch `prototype/canvas-api-token`.
