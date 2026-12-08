# T-01: Canvas API investigation

Short note for the team. It answers what Aryon can read from Canvas with a student's own access, what needs the Canvas admin, how other students would connect, and how the data would stay in sync.

**Status:** endpoints and rules come from the Canvas REST API documentation. The last column was checked on 08 Dec 2026 with Cesar's own student token on `esic.instructure.com`, using `npm run canvas:probe` (field names only, no values).

## Why the API at all

The calendar link (US-01) has three gaps: Canvas says it can be up to 24 hours late, it does not carry the To Do list, and it does not say whether a task was submitted or graded. The API can fill all three for the student's own data.

## Data per type

| Data | Endpoint (GET) | Key fields | Student token enough? | Used by | Confirmed with a real token |
|---|---|---|---|---|---|
| Courses | `/api/v1/courses?enrollment_state=active` | `id`, `name`, `course_code` | Yes | T-03 | Yes (HTTP 200) |
| Course grade | `/api/v1/users/self/enrollments?type[]=StudentEnrollment` | `grades.current_score`, `grades.final_score` (numbers); `current_grade` and `final_grade` came back empty, so ESIC shows percentages, not letter grades | Yes, unless the teacher hides totals | US-54, US-44 | Yes (HTTP 200) |
| Assignments and deadlines | `/api/v1/courses/:id/assignments` | `name`, `due_at`, `lock_at`, `points_possible`, `html_url` | Yes | T-03 | Yes (HTTP 200) |
| Brief and instructions | same | `description` (HTML), `submission_types`, `allowed_extensions` | Yes, if the teacher wrote them | US-50, US-58 | Yes: `description` and `submission_types` came back; `allowed_extensions` only appears when the teacher sets it |
| Submission status | same, with `include[]=submission` | `submission.workflow_state`, `submitted_at`, `missing`, `late`, `excused` | Yes | US-49, US-51 | Yes (all five fields present) |
| Assignment grades | `/api/v1/courses/:id/students/submissions?student_ids[]=self` | `score`, `grade`, `posted_at` | Yes, only once the teacher has released (posted) the grade | US-54, US-44 | Yes (HTTP 200, all three fields present) |
| To Do list | `/api/v1/planner/items` | `plannable_type`, `plannable_date`, `submissions`, `planner_override` | Yes | US-49 | Yes (HTTP 200) |
| Exams | No "exam" type in Canvas. See the rule below | `is_quiz_assignment`, `submission_types`, `name` | Yes | US-53 | Partly: `is_quiz_assignment` comes with assignments, but the classic quizzes list (`/api/v1/courses/:id/quizzes`) answered 404, so ESIC most likely uses New Quizzes. Upcoming events (`/api/v1/users/self/upcoming_events`) work |
| Anything in the admin area | `/api/v1/accounts`, account reports | — | **No** (admin only) | — | Confirmed no access: Canvas answers 200 with an empty list, so a student sees no accounts |

### Exam rule proposal (US-53)

Canvas has no exam category, so Aryon has to infer it. Proposal, in order:

1. Quizzes: `is_quiz_assignment` is true, or `submission_types` includes `online_quiz`, or a New Quizzes assignment (`external_tool` with the quiz tool).
2. Title words: exam, midterm, final, test, examen, parcial, prueba (case-insensitive).
3. Teacher calendar events (not assignments) with those words: `/api/v1/calendar_events?type=event&context_codes[]=course_<id>`.

David should confirm the rule. Option 2 also works today with the calendar link, so US-53 can start before the API is available.

## What the real-token check showed

- A student token reads everything Aryon needs for its own user: courses, assignments with deadlines and briefs, submission status, assignment grades, course scores, the To Do list and upcoming events.
- Grades are possible (US-54): course scores come as percentages from the enrolments call, and assignment grades once the teacher has released them.
- Exams (US-53): the classic quizzes list is switched off at ESIC, so exam detection should rely on `is_quiz_assignment`, the title words and teacher calendar events.
- Nothing in the admin area is visible to a student.

## What needs the Canvas admin

| Need | Why |
|---|---|
| Letting **other** students connect | Canvas's rules allow personal tokens only for a user's own use. A real app must use OAuth, which needs a **Developer Key** created by the school's Canvas admin (ESIC). |
| Push updates (webhooks / Live Events) | Configured at account level by the admin. Students cannot subscribe. |
| Reading other users' data, account reports | Admin or teacher roles only. Aryon never needs this. |

The school can also switch off personal tokens for students. If `canvas:probe` reports "bad token" right after creating a fresh token, check this first.

## How another student would connect (OAuth 2)

1. The ESIC admin creates a Developer Key for Aryon and gives the team a client id and secret, with Aryon's redirect address.
2. The student taps "Connect Canvas". Aryon sends them to `https://<school>/login/oauth2/auth?client_id=…&response_type=code&redirect_uri=…&state=…`.
3. The student signs in to Canvas and approves.
4. Canvas sends them back with a one-time `code`. Aryon's server swaps it at `POST /login/oauth2/token` for an access token (valid about 1 hour) and a refresh token.
5. Aryon stores the refresh token on the server only, and gets new access tokens when needed. The student can revoke access in Canvas at any time.

This needs accounts (US-05) and a server-side store, because the tokens must never live in the browser.

## Keeping assignments in sync

- No push for students, so Aryon polls: on opening the app, on Refresh (US-10), and every few hours in the background (US-11).
- One refresh = 1 call for courses + 1 per course for assignments with submissions, or 1 call to `/api/v1/planner/items` with a date window. The planner call is the cheapest way to get deadlines and submission status together.
- Canvas limits each token with a request budget (`X-Rate-Limit-Remaining` header). Polling every few hours is far below it.
- The calendar link stays as the fallback for anyone without API access.

## Recommendations for the dependent tasks

| Task | Recommendation |
|---|---|
| T-03 Proof of concept | Use Cesar's personal token with his own account (allowed by Canvas for personal testing), with simulated data as the fallback. Reuse the read-only client from the `prototype/canvas-api-token` branch. |
| US-54 / US-44 Grades | Feasible with a student token (confirmed). Use the enrolments call for course scores. Show "Not released yet" when a grade is hidden. |
| US-53 Exams | Start with the title rule on the calendar data; once the API is connected add `is_quiz_assignment` and teacher calendar events. Do not use the classic quizzes list (switched off at ESIC). |
| US-50 Task preview | The brief and instructions come from `description`, which the calendar link does not carry. Needs the API (T-03). |
| Other students | Ask the ESIC Canvas admin about a Developer Key now; it is the only blocker for real users. |

## Run the check yourself

1. In Canvas: Account → Settings → Approved Integrations → New Access Token. Give it a purpose ("Aryon T-01") and an expiry date a few days away.
2. Put it in `.env.local` (ignored by git) as `CANVAS_TOKEN`, and your school's address as `CANVAS_BASE_URL` (e.g. `https://esic.instructure.com`).
3. Run `npm run canvas:probe`. It sends only GET requests and prints each endpoint's status and field names, never values or grades.
4. Copy each verdict into the last column above. Delete the token in Canvas when T-01 is done.
