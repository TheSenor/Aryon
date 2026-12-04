# US-30: reminder plan

One email, 24 hours before each unfinished deadline.

**Why email:** it works on every phone. Web push on iPhone only works after the student adds Aryon to their home screen.

**Needs first:** accounts (US-05), because deadlines are currently saved only on the student's device.

1. Save each student's items, email address and time zone in the database. The time zone matters for deadlines stored as a local time, such as 23:59.
2. Every 15 minutes, a scheduled database job (Supabase Cron) finds unfinished items due within 24 hours that have no reminder yet.
3. Before sending, record the reminder in a `reminders` table that allows one row per student and item. This prevents duplicates.
4. Send the email through a service such as Resend, with the title, course, exact due time and a link to Aryon.
5. If the due date changes, delete the old row so the new date gets its own reminder.

**Limit:** the server only knows about Canvas changes from the last time the student refreshed.

**Test:** one item due in 23 hours gets exactly one email; a done item gets none.
