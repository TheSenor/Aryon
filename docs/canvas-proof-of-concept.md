# T-03: Canvas proof of concept

Aryon can now read deadlines, grades and hand-in status straight from the Canvas API, not only from the calendar link. On the import screen, choose **Try the Canvas connection (test)**.

## Automatic connection on your own computer

With `CANVAS_TOKEN` and `CANVAS_BASE_URL` in `.env.local`, `npm run dev` connects to your Canvas by itself. When Aryon opens on localhost and holds sample or simulated data (or has never imported), it imports from the Canvas API without asking, and it refreshes an older import after 30 minutes. A calendar link you pasted yourself is never replaced. The browser only learns whether a token exists (`GET /api/import`), never the token. Checked on 12 Dec 2026: 69 assignments across 9 courses, 22 still open, 47 handed in.

## How it works

| Where it runs | What it reads |
|---|---|
| A team member's own computer (`npm run dev`) with `CANVAS_TOKEN` and `CANVAS_BASE_URL` in `.env.local` | That person's own Canvas account, through their personal token |
| Anywhere else, including the live demo | Simulated data: the sample calendar plus grades and handed-in work |

One import reads the active courses, each course's assignments with the student's submission, and the course scores from the enrolments call. GET requests only. The token stays on the server and is never sent to the browser.

What the student sees:

- **Focus, Week, Courses:** the same views, now filled from Canvas. Work Canvas says was handed in arrives as done.
- **Courses:** the course grade and the released assignment grades (US-54).
- **Focus:** quizzes count as exams in Upcoming exams (US-53).

## Checked on 10 Dec 2026 with Cesar's own account

- Import works end to end in about 10 seconds: 9 current courses, 69 assignments with dates, 45 handed in, 28 with a released grade, 3 courses with the total hidden by the teacher.
- Canvas calls 36 courses "active", most of them from old terms. Aryon keeps only courses with work due in the last 120 days.

## Limits

- **One person only.** Canvas allows personal tokens only for their owner's own use, so this mode is switched off outside `npm run dev`. Real students need OAuth with a Developer Key from the ESIC Canvas admin (see [canvas-api.md](canvas-api.md)).
- **No background refresh.** Data updates when the student taps Refresh.
- **Assignments without a due date** are skipped, as in the calendar link.
- **Teacher calendar events** (exam days that are not assignments) are not read yet; the calendar link still brings them in, and the title rule spots exams there.
- **Slow first load:** about 10 seconds, because each course is one more call. The planner call (`/api/v1/planner/items`) could replace them with one call once we only need upcoming work.
