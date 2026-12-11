# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

University students whose courses run on Canvas LMS. ESIC is the test case, but nothing in the product should be ESIC-specific. They use Aryon on a laptop to plan the week and on a phone between classes to check what is due next; both matter equally.

## Product Purpose

Aryon turns the scattered Canvas data of a term (deadlines, exams, grades, submissions) into one calm daily plan: what to do today, what is coming, and how each course is going. Success is a student who opens Aryon each morning, knows what to work on, and never misses a deadline.

## Positioning

A planning layer built on the student's real Canvas data, not a blank to-do app. General tools (Notion, Todoist, Google Calendar) need manual setup and drift out of sync; Canvas's own to-do list and calendar are unreliable and passive. Aryon imports the work, then helps decide the order and the time to do it.

## Operating Context

- Data arrives from a Canvas calendar feed link, or from the Canvas API with a personal token on the student's own computer. The public demo uses sample and simulated data.
- Canvas changes can take up to 24 hours to reach a calendar feed.
- Everything is stored on the student's device (localStorage); there are no accounts yet (US-05 not started).
- Students also add their own tasks and grades by hand.

## Capabilities and Constraints

- Next.js 16 / React 19 app, plain CSS, deployed on Vercel.
- Existing features to preserve: feed and Canvas API import with clear error messages, de-duplication, mark done with undo, manual tasks, exact local dates and times, upcoming exams (inferred: Canvas has no exam type), top priorities, course progress, Canvas grades plus the student's own grades and average, absence tracker (hours allowed per course), course colour identity, light and dark themes, last-updated and refresh.
- Planning and prioritization are rule-based. Decision (10 Dec 2026): no calls to AI models. Nothing may be presented as AI.
- Reminders by email (US-30) need accounts first; until then reminders can only appear while Aryon is open.

## Evidence on Hand

- Sample Canvas calendar: `sample/canvas.ics` (shifted to today's date on import).
- Simulated Canvas grades and submissions: `lib/canvas.ts` `simulateCanvas`.
- No real users, testimonials or usage numbers exist yet; none may be invented.

## Product Principles

1. Real data first: every item shows where it came from (Canvas or added by hand) and nothing is faked.
2. Decide for the student, but show why: an order or a plan always comes with its reason.
3. Open, see, act: the most important action on any screen is one tap or one keystroke away.
4. Calm over busy: urgency is rare and therefore meaningful.
5. The student's own plan is theirs: imports never overwrite what they planned, typed or marked done.
