# The Aryon Project (Name TBD)

A personal study command center for university students. Aryon reads your Canvas deadlines and turns them into a calm plan for today and the week. Canvas is only the source; Aryon is where you decide what to do next. In English and Spanish.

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

See [progress](docs/progress.md) for the status of each one in Sprint 1 and Sprint 2, and the [Daily Scrum log](#daily-scrum-log) below for what we did each day. The [academic workflow map](docs/academic-workflow.md) connects the Sprint 2 views to the six stages of an assignment.

## Design direction

The full system is in [DESIGN.md](DESIGN.md). It started as the Sprint 2 redesign approved by David, and now follows the Aryon logo.

- The Aryon logo (a blue "A" with an orange flame) in the sidebar, the phone bar, the loading and welcome screens, the browser tab, the phone icon and the picture shown when the link is shared
- Colours from the logo: cool near-white by day and the logo's deep navy at night, the logo blue for what to do next, green for done and progress, the logo orange for "soon", red only for late
- Today opens with a short deck of task cards; tapping one opens the task in a center peek over the blurred page, with its brief, your notes and steps
- Small, quick animations, and a little confetti when you finish a task; all of it stops if your device asks for less motion
- English or Spanish, chosen in Settings, never mixed on one screen
- Every suggestion says why it was made. The rules are simple and written down; nothing is presented as AI

## Open questions

- Students only, or teachers too?
- Web first or mobile first?
- Read-only sync, or write back to Canvas?
- Free, freemium or school licence?

## The app

Live demo: https://aryon-olive.vercel.app

A Next.js app that imports a Canvas calendar feed and helps you plan around it:

- **Today**: a short daily briefing, then a deck of up to five task cards (the one to do first has a Start focus button), what comes after, the exams to study for with a button to plan study days, and how each course is going (progress and grade).
- **Week**: a calendar with one column per day. Each task is a card with its course, status (Not started, In progress, Done, Late), days left and a coloured type label. Drag a task onto the day you'll work on it; on a phone, open it and pick a day.
- **Task types**: every task is an Exam (red), Presentation (orange), Project (plum) or Assignment (blue). Aryon guesses the type from the title, in English or Spanish, and you can change it in the task's details. Your choice is kept when Canvas is imported again.
- **Focus**: a timer for one task (25 minutes of work and 5 of rest by default) that keeps track of the time you put in.
- **Courses**: each course's open work, progress, grades (from Canvas and your own) and absences.
- **Settings**: language (English or Spanish), theme, timer length, deadline reminders, the absence rule and your Canvas data.

Press Ctrl+K (Cmd+K on a Mac) to search or to add a task in plain words, like "Essay draft fri 18:00 #fin". Click any card or task to open it in the peek: the brief, your own notes, steps, the day you'll work on it, Mark as done, and a link back to Canvas.

```
npm install
npm run dev     # http://127.0.0.1:3000
npm test
```

| Part | Where |
|---|---|
| Fetching and reading the Canvas feed (connects by itself with a local token) | `lib/feed.ts`, `app/api/import` |
| Canvas API test connection and simulated data (T-03) | `lib/canvas.ts`, [notes](docs/canvas-proof-of-concept.md) |
| Grades (US-44, US-54), exams (US-53), absences (US-45) | `lib/grades.ts`, `lib/exams.ts`, `lib/absences.ts` |
| Top 3 priorities (US-49) | `lib/priorities.ts` |
| Ranking with reasons, daily briefing, study days, week load, quick add | `lib/planner.ts` |
| Deadline alerts and reminders | `lib/alerts.ts` |
| Theme and course colours (US-47, US-52) | `lib/theme.ts`, `lib/course-identity.ts`, `app/ui/theme.tsx` |
| Design system (colours, type, rows, cards, peek, motion) | `app/globals.css`, [DESIGN.md](DESIGN.md) |
| Logo and app icons | `app/ui/brand.tsx`, `public/brand/`, `app/icon.svg`, `app/apple-icon.tsx`, `app/opengraph-image.tsx`, `app/manifest.ts` |
| English and Spanish | `lib/i18n.ts`, `app/ui/lang.tsx` |
| Duplicates and ordering | `lib/items.ts` |
| Saved data (on the device) | `lib/store.ts` |
| Screens | `app/` |
| Sample calendar, moved to today's date | `sample/canvas.ics` |

A Canvas feed link contains a private token. Never commit one.

An earlier version that used a Canvas access token is on the local branch `prototype/canvas-api-token`.

## Daily Scrum log

Copied from the team's Scrum Board. Newest entries are at the bottom.

| Date | Sprint | Name | What I did | What I will do next | Problems (blockers) |
|---|---|---|---|---|---|
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-08 with Julio. If the same assignment comes in twice, Aryon now shows it only once, and everything is sorted from the closest deadline to the farthest. | Make every task show the exact day, date and time (US-28). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-08 with Cesar. If the same assignment comes in twice, Aryon now shows it only once, and everything is sorted from the closest deadline to the farthest. | Make every task show the exact day, date and time (US-28). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-28 with Julio. Every task now shows the weekday, date and time in your own time zone, like 'Thu 23:59', so you can't misread a deadline. | Let students paste their Canvas calendar link (US-01, US-03). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-28 with Cesar. Every task now shows the weekday, date and time in your own time zone, like 'Thu 23:59', so you can't misread a deadline. | Let students paste their Canvas calendar link (US-01, US-03). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-01 and US-03 with Julio. You can paste your Canvas calendar link and your deadlines come into Aryon. If the link is wrong, it tells you why and imports nothing. You can also try it with sample data. | Let students add their own tasks (US-26). | We only tried it with sample data so far. We still need to test it with a real Canvas link. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-01 and US-03 with Cesar. You can paste your Canvas calendar link and your deadlines come into Aryon. If the link is wrong, it tells you why and imports nothing. You can also try it with sample data. | Let students add their own tasks (US-26). | We only tried it with sample data so far. We still need to test it with a real Canvas link. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-26 with Julio. You can add your own task with a title, course, date and time, and it shows up in every view. | Make the app comfortable to use on a phone (US-35). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-26 with Cesar. You can add your own task with a title, course, date and time, and it shows up in every view. | Make the app comfortable to use on a phone (US-35). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-35 with Julio. Aryon is now made for the phone, with a tab bar at the bottom and big buttons you can use with one hand. | Let students mark tasks as done (US-09). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-35 with Cesar. Aryon is now made for the phone, with a tab bar at the bottom and big buttons you can use with one hand. | Let students mark tasks as done (US-09). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-09 with Julio. You can mark a task as done and it stays done when you open the app again. If you tap it by mistake, you have a few seconds to undo it. | Build the Focus view (US-14, US-15). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-09 with Cesar. You can mark a task as done and it stays done when you open the app again. If you tap it by mistake, you have a few seconds to undo it. | Build the Focus view (US-14, US-15). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-14 and US-15 with Julio. The Focus tab shows the next thing you have to hand in at the top, and below it everything due in the next 72 hours. | Build the Week view (US-18). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-14 and US-15 with Cesar. The Focus tab shows the next thing you have to hand in at the top, and below it everything due in the next 72 hours. | Build the Week view (US-18). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-18 with Julio. The Week tab shows the next 7 days and how many tasks are still left on each day. | Build the By Course view (US-23). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-18 with Cesar. The Week tab shows the next 7 days and how many tasks are still left on each day. | Build the By Course view (US-23). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-23 with Julio. The By Course tab shows all the pending tasks of each subject in one place. | Explain where to find the Canvas link (US-02, US-04). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-23 with Cesar. The By Course tab shows all the pending tasks of each subject in one place. | Explain where to find the Canvas link (US-02, US-04). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-02 and US-04 with Julio. A short 3-step help shows where to find your Canvas link, and after you import it Focus opens straight away with your deadlines. | Show when the data was last updated (US-10). | None. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-02 and US-04 with Cesar. A short 3-step help shows where to find your Canvas link, and after you import it Focus opens straight away with your deadlines. | Show when the data was last updated (US-10). | None. |
| 04 Dec 2026 | Sprint 1 | Cesar | Finished US-10 with Julio. Aryon shows when your data was last updated, with a button to refresh it, and says that Canvas changes can take up to 24 hours to show up. | Build the reminder 24 hours before each deadline (US-30), we already wrote the plan for it. Then accounts (US-05). | We didn't get to the reminder or accounts this sprint, so for now everything is saved only on your phone. Canvas can also take up to 24 hours to update the link. |
| 04 Dec 2026 | Sprint 1 | Julio | Finished US-10 with Cesar. Aryon shows when your data was last updated, with a button to refresh it, and says that Canvas changes can take up to 24 hours to show up. | Build the reminder 24 hours before each deadline (US-30), we already wrote the plan for it. Then accounts (US-05). | We didn't get to the reminder or accounts this sprint, so for now everything is saved only on your phone. Canvas can also take up to 24 hours to update the link. |
| 08 Dec 2026 | Sprint 2 | Cesar | Finished US-51. Now when you open a course in the Courses tab, you can see how much of it you've done, like 80% with a progress bar. At first I put it in Focus, but it looked too busy there, so I moved it inside each course. I also started looking into the Canvas API (T-01). | Finish checking the Canvas API with my own account, and then start on the top 3 priorities in Focus (US-49). | David needs to OK that the course progress is now in Courses instead of Focus. For the Canvas check I still have to create my own access token. |
| 08 Dec 2026 | Sprint 2 | Cesar | Finished US-49. Focus now shows just your top 3 tasks, with the most urgent one first, how soon it's due, and a link to see the whole week. | Check the Canvas API with my own account (T-01), so the top 3 can also show upcoming exams later (US-53). | For the Canvas check I still have to create my own access token. |
| 08 Dec 2026 | Sprint 2 | Cesar | Finished T-01. I tested Canvas with my own account: we can read courses, assignments, deadlines, what's submitted or missing, grades and the To Do list. The only thing switched off at ESIC is the quiz list, so exams will be spotted another way. | Start on upcoming exams in Focus (US-53) or grades from Canvas (US-54). | To let other students connect their Canvas, we need permission from the ESIC Canvas admin, but as of right now we will focus on doing this as a small project, so if we want to escalate one day, we will of course ask the admin |
| 08 Dec 2026 | Sprint 2 | Julio | Finished T-02. Focus, Week and Courses now share a marine palette, typography and rounded cards in light and dark themes. I approved both themes after reviewing the demo. I personally prefer dark. The production build and all 15 tests passed, and all three views were checked at mobile width with sample data. | David approved PR #4. Next I’ll build US-47 so Aryon remembers the student’s theme choice. | Vercel blocked the second preview deployment of the approved files on 8 Dec. The PR includes the light/dark comparison and steps to run the branch locally. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished T-03. Aryon can now pull my deadlines, grades and what I've already handed in straight from Canvas, using my own account. On the demo it shows the same thing with made-up data, so anyone can try it. | Show grades from Canvas inside Aryon (US-54). | It only works with my own account for now. For other students we'd still need the ESIC Canvas admin. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-54. When you open a course you now see your grade for that course and the grades of the assignments the teacher has released. If the teacher hides the total, it says it's not released yet. | Show upcoming exams in Focus (US-53). | I put the grades in Courses, next to the course progress, instead of Focus, so Focus stays calm. David needs to OK that. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-53. Focus now shows your exams for the next month, how many days are left for each, and which subjects you should start studying for. Exams in your top 3 are marked too. | Talk with Julio about fitting the exams and grades into the new Focus dashboard (US-48). | Canvas has no exam type, so Aryon guesses from quizzes and words like exam, midterm or parcial in the title. David should check the rule. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-45, now that David said yes. In each course you put how many hours of class it has per week and how many hours you've missed, and Aryon tells you how many you can still miss (20% of the 15 weeks). It warns you when you're close and when you're over. | Help Julio with the Focus dashboard (US-48): he builds the layout, and I connect the exam, top 3, progress and grade blocks. | For now the hours missed have to be copied by hand from the ESIC portal. Reading them automatically would need our university login, so it's an idea for later. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-44. You can now add your own grades in each course, and Aryon shows your average from those plus the grades that come from Canvas. | Check that Focus shows the exams, top 3, course progress and grades from my work (US-48). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Today we merged all the pull requests we had so far into the main version of Aryon: the top 3, the Canvas work, the new design, grades, exams, absences, and Julio's Week board and Focus dashboard. I checked that everything works together. | Julio still has some Sprint 2 tasks to finish. Once he's done, we'll merge again. | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished T-06, now that David approved it. I redesigned all of Aryon with a calmer look: marine green with one blue accent, simple rows instead of cards, and light and dark modes that work the same on a phone and a computer. | Add a short daily briefing on Today (US-60). | The new design shows the course colour but not the emoji, and Today replaces the Focus dashboard. I need to agree that with Julio (US-52, US-48). |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-60. When you open Aryon you now get a short summary of your day: what's due soon, which task to start with, your busiest day and exams you haven't planned for. | Make the task order explain itself (US-61). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-61. Tasks are now in order by how soon they're due, exams and how busy your days are, and each one says why it's there. | Build a focus timer (US-62). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-62. You can start a 25 minute focus timer on one task, with a 5 minute break, and Aryon remembers how long you worked on it. | Let students plan their week by dragging tasks (US-63). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-63. In Week you can drag a task onto the day you'll work on it. On a phone you open the task and pick the day. | Add a quick search and add box (US-64). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-64. Ctrl+K opens a box where you can search, jump anywhere, or add a task just by typing something like 'Essay draft fri 18:00'. | Help students plan study days before exams (US-65). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-65. One button now spreads study sessions over the quietest days before an exam. | Add alerts and reminders for deadlines (US-66). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-66. Aryon now warns you about late and soon-due work, and if you switch it on, your browser reminds you 24 hours before a deadline. | Show all of a task's details in one place (US-67). | The browser reminder only works while Aryon is open in a tab. Phone or email reminders will need accounts (US-05). |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-67. Clicking a task opens its details: brief, steps, the day you'll work on it and a link to Canvas. This also covered some older ideas, like editing your own tasks and splitting work into steps. | Show the redesign to David and Julio and merge it once we agree. | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-68. Every task now has a coloured label saying if it's an exam, a presentation, a project or an assignment. Aryon guesses it from the title, and you can change it yourself. | Make the Week view look like a real calendar (US-69). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-69. Week now looks like a calendar, with a card for each task showing its course, whether you've started it, how many days are left and its label. | Show the redesign to David and Julio and merge it once we agree. | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-70. I cleaned up the look: calmer colours, simpler Week cards, and the Today headline is shorter. | Make sure everything fits on a phone (US-71). | None. |
| 10 Dec 2026 | Sprint 2 | Cesar | Finished US-71. Today, Focus and Courses no longer scroll sideways on a phone, and the task sheet slides up and closes with a swipe. | Show the redesign to David and Julio and merge it once we agree. | None. |
| 12 Dec 2026 | Sprint 2 | Cesar | Julio is off sick, so I took over his Sprint 2 tasks. Finished US-52: every course now has its own colour and a small icon, like a book or a compass, and you see the same one in Today, Week and Courses. | Turn Today into the dashboard (US-48). | We dropped the emoji idea because the new design doesn't use emoji, so it's an icon instead. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-48 for Julio. Today now has three clear parts: what to do next, which exams to study for, and how each course is going, with your progress and your grade. | Add the task preview in Week (US-50). | Focus stays as the timer, so the dashboard lives on Today. David should OK that. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-50 for Julio. On a computer, if you rest the mouse on a task in Week, a small see-through box shows its brief, instructions, what to hand in and the deadline. On a phone you tap it and the full details open. | Check the calm design and the Week board (US-37, US-46). | Canvas doesn't always send the brief, so some tasks just say so. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-37 for Julio. The blue colour now only marks the one task you should do first, on Today and in Week. | Check the Week board (US-46). | None. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-46 for Julio. Week already shows one column per day with a card for each task since the calendar I built (US-69), so I checked it against what we agreed and closed it. | Check light and dark mode (US-47). | None. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-47 for Julio. You can pick light or dark in Settings, every tab follows it, and Aryon remembers it next time you open it. | Update the academic workflow map (T-04). | None. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished T-04 for Julio. I updated the map of the six steps of an assignment so it matches the app as it is now. All of Julio's Sprint 2 tasks are done. | Add the Aryon logo to the app (US-72): the browser tab, the phone icon and the picture when you share the link. | I still need the logo file. David will look at the map in the Sprint Review. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-72. Aryon now has its own logo in the browser tab, on the phone's home screen and in the picture you see when someone shares the link. | Put the logo and its colours in the app (US-73). | None. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-73. The logo is in the side menu, the phone bar and the welcome and loading screens, and the colours come from it: blue for what's next, green for done, orange for soon. Dark mode is the logo's navy. I checked that all the text is easy to read. | Turn Today's tasks into cards you can open (US-74). | None. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-74. Today starts with a few task cards. Tap one and the whole task opens: the brief, your own notes, steps, the deadline, a link to Canvas and Mark as done. On a phone you swipe through the cards. | Make it feel smoother (US-75). | Canvas doesn't always send the brief, so those cards say so and point you to Canvas. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-75. Screens and cards move smoothly, there's a loading screen with the logo instead of a blank page, and finishing a task throws a little confetti. If your phone asks for less motion, it all switches off. | Add Spanish (US-76). | None. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-76. You can now use Aryon in English or Spanish. You pick it in Settings or on the welcome screen and it remembers. Adding a task also understands Spanish, like 'Ensayo mañana 18:00'. | Show the new look to David and Julio and merge it once we agree. | Canvas titles and briefs stay as the teachers wrote them, so they don't get translated. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-77. A task now opens in a small card in the middle of the page, over a blurred background, instead of taking the whole screen. It's the same everywhere (Today, Week, Courses) and on the phone. You close it with Esc, the X or a tap outside. | Make Aryon load my real Canvas work by itself (US-78). | None. |
| 12 Dec 2026 | Sprint 2 | Cesar | Finished US-78. On my own computer Aryon now connects to Canvas by itself and loads my real assignments: 69 tasks in 9 courses, 22 still to do. It refreshes by itself if the data is old. | Show the new look to David and Julio. | It only works on my computer, because a Canvas token is personal. Real students will need the official login later. Everything is now merged into main. |
