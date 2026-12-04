# Sprint progress

Live demo: https://aryon-olive.vercel.app

| Story | Status | Note |
|---|---|---|
| US-01 Canvas import | Done | Tested with sample data and test feeds; still to try with a real personal feed link. |
| US-03 Import errors | Done | Wrong or failing links get a plain explanation, and nothing is imported. |
| US-08 Deduplicate and order | Done | Same title, course and due date become one item; nearest first. |
| US-28 Exact dates | Done | Weekday, date and time in the device's own time zone. |
| US-14 Focus: next item | Done | The next unfinished item is the top card. |
| US-15 Focus: next 72 hours | Done | Listed below the top card, with an empty state. |
| US-09 Mark as done | Done | Stays after reload, and can be undone for 6 seconds. |
| US-18 Week view | Done | Today and the next 6 days, with counts and items. |
| US-23 By Course view | Done | Tap a course to see its unfinished items. |
| US-26 Manual tasks | Done | Appear in all three views. |
| US-35 Mobile first | Done | Bottom tab bar and large buttons; checked at 375 px wide. |
| US-02 Find my link | Done | Three steps on the import screen. |
| US-04 Straight to Focus | Done | A successful import opens Focus. |
| US-10 Last updated and refresh | Done | Refresh keeps done items and manual tasks. |
| US-05 Account | Not started | Needs approval to create a Supabase project. Data is saved on the device for now. |
| US-30 Reminder | Not started | Planned in [reminder-plan.md](reminder-plan.md). |
