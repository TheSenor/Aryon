---
name: Aryon
description: Your study command center, built on your Canvas deadlines.
colors:
  paper: "light-dark(oklch(0.985 0.004 255), oklch(0.165 0.032 266))"
  raised: "light-dark(oklch(1 0 0), oklch(0.205 0.036 266))"
  sunken: "light-dark(oklch(0.968 0.006 255), oklch(0.145 0.03 266))"
  shelf: "light-dark(oklch(0.945 0.009 258), oklch(0.25 0.04 266))"
  rule: "light-dark(oklch(0.91 0.009 258), oklch(0.285 0.038 266))"
  rule-strong: "light-dark(oklch(0.83 0.013 258), oklch(0.38 0.042 266))"
  ink: "light-dark(oklch(0.24 0.045 266), oklch(0.96 0.007 260))"
  quiet: "light-dark(oklch(0.45 0.03 264), oklch(0.78 0.02 262))"
  faint: "light-dark(oklch(0.5 0.022 264), oklch(0.65 0.022 262))"
  accent: "light-dark(oklch(0.47 0.19 263), oklch(0.75 0.13 263))"
  accent-fill: "light-dark(oklch(0.45 0.2 264), oklch(0.53 0.2 264))"
  accent-ink: "oklch(0.99 0 0)"
  accent-wash: "light-dark(oklch(0.95 0.028 263), oklch(0.3 0.08 264))"
  green: "light-dark(oklch(0.5 0.1 176), oklch(0.77 0.12 172))"
  green-wash: "light-dark(oklch(0.94 0.035 176), oklch(0.29 0.055 176))"
  urgent: "light-dark(oklch(0.53 0.19 27), oklch(0.72 0.15 25))"
  urgent-wash: "light-dark(oklch(0.95 0.03 27), oklch(0.29 0.065 25))"
  soon: "light-dark(oklch(0.53 0.15 50), oklch(0.79 0.13 62))"
  soon-wash: "light-dark(oklch(0.95 0.035 60), oklch(0.3 0.06 55))"
  logo-blue: "#0336AB"
  logo-fold: "#012A8D"
  logo-flame: "#F87309"
  logo-ember: "#FCAE5B"
  logo-navy: "#021A56"
typography:
  display:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"ss01\", \"cv11\""
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
  numeric:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    letterSpacing: "-0.01em"
    fontFeature: "\"tnum\""
  clock:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "clamp(2.75rem, 2rem + 3vw, 3.75rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.04em"
rounded:
  spine: "2px"
  kbd: "4px"
  sm: "5px"
  md: "8px"
  toast: "10px"
  overlay: "12px"
  sheet: "14px"
  round: "999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  section: "2.25rem"
  page-x: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.md}"
    padding: "0 0.8rem"
    height: "2.25rem"
  button-default:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 0.8rem"
    height: "2.25rem"
  button-default-hover:
    backgroundColor: "{colors.shelf}"
  button-ghost:
    textColor: "{colors.quiet}"
    rounded: "{rounded.md}"
    padding: "0 0.8rem"
    height: "2.25rem"
  button-ghost-hover:
    backgroundColor: "{colors.shelf}"
    textColor: "{colors.ink}"
  input:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.7rem"
    height: "2.5rem"
  catalogue-row:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "0.55rem 0.5rem"
    height: "3.25rem"
  catalogue-row-active:
    backgroundColor: "{colors.accent-wash}"
  date-slip:
    textColor: "{colors.ink}"
    typography: "{typography.numeric}"
    width: "5.5rem"
  check:
    backgroundColor: "{colors.raised}"
    rounded: "{rounded.round}"
    size: "1.375rem"
  check-done:
    backgroundColor: "{colors.green}"
    textColor: "{colors.paper}"
  nav-link-active:
    backgroundColor: "{colors.shelf}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "2.125rem"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.toast}"
    padding: "0.55rem 0.55rem 0.55rem 0.9rem"
  command-palette:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.overlay}"
    width: "min(40rem, calc(100vw - 1.5rem))"
  task-peek:
    backgroundColor: "{colors.raised}"
    rounded: "16px"
    width: "min(44rem, calc(100vw - 1.5rem))"
  task-card:
    backgroundColor: "{colors.raised}"
    rounded: "14px"
    padding: "0.95rem 1rem 1rem"
---

# Design System: Aryon

## Overview

**Creative North Star: "The Command Center"**

Aryon is a student's personal command center. It reads the Canvas calendar, but it is not Canvas: Canvas is only the source, and Aryon is where the student decides what to do next, plans the week and does the work. The bar for quality is set by calm, precise tools such as Notion and Linear, without copying either.

The identity comes from the Aryon logo: a royal-blue "A" with an orange flame and a navy wordmark. The rooms are cool near-white paper by day and the logo's deep navy at night. The logo blue does the pointing (selection, the primary action, today); marine green means done and progress; the logo's orange means "soon"; red is kept for late and due within a day. Dates and numbers are stamped in Geist Mono, and Literata is the one reading voice, held back for the daily headline and a few room titles.

Today opens on the work itself: a short deck of task cards (the most relevant three to five), then the rest as hairline rows. A card opens into a center peek that grows out of it over a blurred page, where the brief, notes, steps and every action live. Motion is short, eased and tied to a change of state; finishing a task gets a small burst of confetti in the logo colours; with reduced motion all of it stops.

The whole interface speaks English or Spanish, never a mix. Canvas content (titles, briefs, course names) stays as the teachers wrote it.

**Key Characteristics:**
- Cool near-white by day, logo navy by night; the logo blue is the single accent.
- The logo mark and wordmark in the sidebar, phone bar, loading screen, welcome screen and app icons.
- A deck of task cards at the top of Today; hairline rows for everything else.
- A center peek (a small card in the middle of the page, over a blur) for everything about one task, on every screen size.
- A right-aligned mono date slip on every task row and card.
- Course identity as a line icon in the course hue plus the course name; no emoji.
- English and Spanish from one dictionary (`lib/i18n.ts`); the choice is saved in the browser.
- Keyboard first: Ctrl/Cmd+K palette, single-key views, visible key hints on hover.

## Colors

The palette is taken from the logo. Every pair below passes WCAG AA (4.5:1) for text on `paper`, `raised` and `shelf` in both themes; `ink` is above 14:1, and white on `accent-fill` is 7.6:1 by day and 5.4:1 at night.

### Primary
- **Logo Blue** (`accent`): the only accent. Primary buttons, the selected nav icon and active phone tab, today's number in Week, the focus ring, the caret and native `accent-color`, the "plan" reason tone, "Do first" on the top card, the Focus timer ring. Primary buttons, the switch and the timer ring use the deeper **Blue Fill** (`accent-fill`) so white text (`accent-ink`) reads on it in both themes.
- **Blue Wash** (`accent-wash`): the selected row, a day under a drag, planned chips in Week, text selection and the input focus halo.

### Secondary
- **Marine Green** (`green`): done and progress. The filled check, course progress, the break phase of the timer, the "Canvas connected" dot, the notes "Saved" line. **Marine Wash** (`green-wash`) is its tint.

### Tertiary
- **Flame Orange** (`soon`): the logo's orange, used for due within three days, exams, heavy days, medium priority and the sample-data dot. **Flame Wash** (`soon-wash`) is its tint. The logo's own oranges (`logo-flame`, `logo-ember`) appear only in the mark and in the done confetti.
- **Due-Date Red** (`urgent`): late or due within 24 hours, high priority, destructive confirmation, and nothing else. **Red Wash** (`urgent-wash`) is its tint.

### Neutral
- **Paper** (`paper`): the page in both modes, cool near-white by day and logo navy (hue 266) at night.
- **Raised** (`raised`): buttons, inputs, task cards, the peek, the palette, popovers.
- **Sunken** (`sunken`): the sidebar, the Focus room, inline forms, segmented wells, the "no brief" note.
- **Shelf** (`shelf`): hover, the current nav item, skeleton blocks.
- **Hairline** (`rule`) and **Strong Hairline** (`rule-strong`): separators, and control borders.
- **Ink**, **Quiet**, **Faint**: navy-tinted text in three steps, never pure black.
- **Bar** (`bar`): the phone bars, paper at 86% with a blur. **Veil** (`veil`): the scrim behind the peek and the palette, navy at 32% by day and 60% at night, with a 6px blur.

### Named Rules
**The One Blue Rule.** The logo blue is the only accent. If a second element on a screen wants to be blue, one of them is wrong.

**The Flame Rule.** Orange means "soon". It never decorates, except inside the logo and the done confetti.

**The Stamp Rule.** Red means late or due within a day. It never marks a category and never appears on a calm screen.

**The Two Rooms Rule.** Every colour is a `light-dark()` pair defined once in `app/globals.css`. Components never branch on theme; they read the token. The logo blues lift at night (`#4F7BFF`, `#3461E6`) so the mark keeps its shape on navy.

## Typography

**Display Font:** Literata (with Georgia, serif), weights 400 and 500
**Body Font:** Geist (with ui-sans-serif, system-ui, sans-serif), stylistic sets `ss01` and `cv11`
**Label/Mono Font:** Geist Mono (with ui-monospace, monospace), tabular figures

**Character:** Geist is the room's clear, neutral signage; Geist Mono is the date stamp; Literata is the one reading voice that speaks a sentence a day.

### Hierarchy
- **Display** (Literata 500, clamp(1.375rem → 1.75rem), 1.25, -0.02em, max 34ch): the Today briefing headline only. Room titles share the family at their own sizes: the Import title (clamp 1.75rem → 2.5rem, 1.15), the Focus task title (clamp 1.375rem → 1.875rem, 1.25), and the cleared-desk line (1.25rem, 1.4). The wordmark is the logo itself, drawn as SVG.
- **Headline** (Geist 600, 1.375rem, -0.02em): page titles on Week, Courses and Settings.
- **Title** (Geist 600, 1.25rem, 1.3, -0.02em): the peek heading (1.375rem). Task cards use 1rem (the first card 1.0625rem).
- **Body** (Geist 400, 0.9375rem, 1.5): everything else. Row titles are 500. Long text (Canvas briefs) runs at 1.6 with a 65ch measure.
- **Label** (Geist 600, 0.8125rem, `quiet`): section titles, sentence case, underlined by a hairline, with a mono count at the right.
- **Numeric** (Geist Mono 500, 0.8125rem, tabular, -0.01em): every `<time>`, every count, the slip, datelines, the week range, step days. Stat values use 1.375rem.
- **Clock** (Geist Mono 400, clamp(2.75rem → 3.75rem), 1, -0.04em): the Focus timer only.

### Named Rules
**The One Voice Rule.** Literata appears once per view, as a single sentence or title. Never for UI labels, buttons, lists or body text.

**The Stamped Figure Rule.** Every date, time, count and duration is set in Geist Mono with tabular figures, so columns of dates align like a stamped slip.

**The Sentence Case Rule.** No uppercase labels, no letter-spaced small caps. Section titles are sentence case at 0.8125rem.

## Layout

A single reading column with a fixed sidebar on wide screens.

- **Desktop (≥1024px):** a 15rem fixed sidebar on `sunken` with a right hairline; the main column has 2.5rem top and 3rem side padding. Pages cap at 46rem and centre (`.page`); the Week view is full width (`.page.wide`). When a task is open, the peek sits over the page and the page behind is inert.
- **Phone and tablet (<1024px):** the sidebar is replaced by a sticky top bar (logo, search, alerts, settings) and a fixed five-slot tab bar (Today, Week, a round accent add button, Focus, Courses), both translucent paper with a 10px blur and safe-area padding. Main padding is 1.25rem by 1rem with 6.5rem at the bottom to clear the tab bar.
- **Week:** days stack as hairline-separated rows below 768px; from 768px they become seven columns with hairline column rules (min 18rem tall). The unplanned tray sits under the grid and moves to a 15rem column beside it at ≥1600px.
- **Settings:** label and control sit side by side; below 640px the control stacks under the label.
- **Rhythm:** sections are 2.25rem apart; rows are at least 3.25rem tall with 0.55rem vertical padding; page heads take 1.75rem below them; the briefing takes 1.5rem. Rows bleed 0.5rem into the gutter so their hover fill lines up with the text column.
- **Hover-free devices:** key hints in the sidebar are hidden under `(hover: none)`.

## Elevation & Depth

The room is flat. Depth comes from tone (`sunken` sidebar and Focus room under `raised` controls) not from shadows. Shadows appear on task cards (softly) and on things that float above the page (the peek, popovers, the command palette, toasts). Shadows are tinted with the logo navy (hue 266), never pure black.

### Shadow Vocabulary
- **Card** (`--shadow-card`): task cards at rest.
- **Panel** (`--shadow-panel`): a task card on hover.
- **Pop** (`--shadow-pop`): the peek, the command palette, the alerts popover and toasts.
- **Pressed segment**: the selected option in a segmented control, and the switch knob.

### Named Rules
**The Flat Room Rule.** On the page, only task cards cast a shadow. Overlays that sit above the page do.

**The Short Deck Rule.** Today shows at most five cards; everything else is a row. The first card is the task to do now and carries the only primary button on the deck.

## Shapes

Gently rounded, never soft. Controls, inputs, nav items, palette items and inline forms use 8px; small chips, segmented options and focus outlines use 5px; kbd keys use 4px with a 2px bottom border so they read as keys. Task cards are 14px. Floating surfaces go a step rounder: toasts 10px, the palette and alerts popover 12px, the phone sheet 14px on its top corners only, the peek 16px. Full rounds are reserved for things that are round by nature: the circular check, the switch, the round add button in the tab bar, today's day number and status dots. Catalogue rows have no radius and no border box; only their bottom hairline.

## Components

### Buttons
Quiet and solid: a 2.25rem-tall control with a hairline border, that presses down 1px.
- **Shape:** gently rounded (8px).
- **Primary:** `accent` fill and border, `accent-ink` text, 500 weight, 0.875rem. Hover mixes 12% ink into the blue. One per view region (Start focus, Save, Start/Pause).
- **Default:** `raised` fill, `rule-strong` border, `ink` text; hover to `shelf`.
- **Ghost:** transparent, `quiet` text; hover to `shelf` and `ink`. Icon buttons are square (2.25rem).
- **Small:** 1.875rem tall, 0.8125rem text.
- **Danger:** `urgent` text; the confirm step fills with `urgent`. Deletion always takes two presses ("Delete", then "Delete for good" / "Keep it").
- **Link button:** `accent` text, underline appears on hover.
- **Focus:** a 2px `accent` outline at 2px offset on every focusable element.

### Inputs / Fields
- **Style:** `raised` fill, 1px `rule-strong` border, 8px radius, 2.5rem tall, 0.9375rem text. Labels sit above in `quiet` 500 at 0.8125rem.
- **Focus:** border turns `accent` with a 3px `accent-wash` halo.
- **Error:** border turns `urgent`; the message sits below in `urgent` 500 with an icon and `role="alert"`.
- **Segmented control:** a `sunken` well with a hairline border; the pressed option is `raised` with the pressed-segment shadow.
- **Switch:** 2.5rem × 1.5rem track in `rule-strong`, `accent` when on; the knob slides in 220ms.

### Catalogue Row (signature)
The unit of every list: check, title and course, the reason it ranks here, the date slip.
- **Structure:** a three-column grid (check · title block · slip), min 3.25rem, separated by a 1px `rule` bottom hairline. No background, border box or radius.
- **Title block:** title in 500, one line with ellipsis; a sub-line in `quiet` 0.8125rem carrying the course tag, the second reason, and marks (step count, Exam in `soon`, Yours in `accent`, Brief), each with a 13px Lucide icon.
- **States:** hover fills `shelf` at 60%; the row whose task is open in the panel fills `accent-wash`; done rows show a faint, struck-through title. The whole row is the click target (an invisible overlay on the open button); keyboard focus outlines the row.
- **Draggable rows** show a grab cursor and drop onto Week days.

### Date-Due Slip (signature)
A right-aligned column, min 5.5rem: the due date in Geist Mono 0.8125rem `ink`, and below it "how soon" in the student's words (0.75rem `quiet`), or "All day" or "Done". Tone `urgent` turns both lines red; tone `soon` turns the second line ochre.

### Check
A 1.375rem circle with a 1.5px `rule-strong` border on `raised`, with a 2.75rem invisible hit area. Hover turns the border green; pressing scales to 0.9. Done fills `green` and draws a tick stroke in `paper` (Motion pathLength, 220ms). Smaller 1.125rem checks are used for steps and Week cards.

### Course Tag
A 13px Lucide line icon in the course hue (`oklch(0.5 0.13 <hue>)` on light, `oklch(0.76 0.11 <hue>)` on dark) followed by the course name in `quiet` (max 18ch, ellipsis). The hue and the icon come from `lib/course-identity.ts` by the course's import order: 16 icons (book, compass, leaf, microscope and so on) and eight base hues, so every course keeps its own pair. "No course" gets a `faint` dashed circle. The short form (palette) shows the icon only.

### Type Label
The kind of work, from `lib/task-types.ts`: Exam, Presentation, Project or Assignment. The title suggests it (English and Spanish words, a Canvas quiz is always an exam) and the student can change it in the task peek. Set as a filled tag, 4px radius, 0.75rem 500, padding 0.05rem 0.4rem. Each type has one hue `--h` (exam 12, presentation 58, project 340, assignment 238); the background is `light-dark(oklch(0.95 0.035 h), oklch(0.3 0.06 h))` and the text `light-dark(oklch(0.45 0.13 h), oklch(0.86 0.09 h))`. It sits after the course in every row, on task cards and in Week cards; the peek shows it as its Type control.

### Status Pill
Where the work stands: Not started, In progress (a step ticked off or focus time logged), Done or Late. A fully rounded pill with a 6px dot in the text colour, 0.75rem 500. Not started is `shelf` with `quiet` text; In progress uses `accent-wash` and `accent`, Done `green-wash` and `green`, Late `urgent-wash` and `urgent`. Shown in the task panel, and on Week cards only when a task is in progress or late.

### Week Card
Week is a Monday-to-Sunday calendar in one bordered grid (`rule`, 8px radius), weekday names above it, the date number at the top right of each day and today's number in an `accent` circle; past days are tinted `sunken` and today has a faint `accent-wash`. Each task is a compact card (`raised`, 1px `rule`, 8px radius): check and title (500, up to two lines), the course icon and name in `quiet`, then the type label, a "Do first" mark in `accent` on the single top-ranked task, a status pill only when in progress or late, and the time on the right in tabular sans. Hovering a card with a mouse for 350ms shows the task preview beside it (US-50): a 304px popover with the title, course, type, status, brief, instructions and submission requirements (four lines each at most) and the date slip, on `raised` at 86% with a 14px backdrop blur and the Pop shadow. It hides on leave, scroll, drag and Esc; keyboard focus shows it at once. Clicking still opens the task panel; touch screens skip the preview. Planned work has a dashed border; events and steps sit flat. Cards press to 98.5%. Switching weeks slides the grid 18px in the direction of travel. The To plan tray lists only work due outside the visible week. On phones the days stack and the cards run full width.

### Reasons
Why a task ranks where it does, as a single line of plain words in 500 weight, 0.8125rem, joined by a `faint` middle dot with 0.4rem either side. Words take their tone colour: `urgent`, `soon`, `accent` for a plan, otherwise `quiet`. No backgrounds, borders or pills.

### Logo
`app/ui/brand.tsx` draws the logo from SVG paths traced from the original artwork: `LogoMark` (the "A" and flame), `Logo` (mark and wordmark, used in the sidebar and phone bar) and `LogoStacked` (mark over wordmark, on the welcome screen). The mark reads its colours from `--logo-*` tokens, so it adapts to the dark room. Standalone files live in `public/brand/`; the favicon is `app/icon.svg`, and the phone icon, share image and web manifest are generated from the same artwork.

### Task Card (Today's deck)
Up to five cards at the top of Today: today's work first, then the next most relevant. Each card (`raised`, 1px `rule`, 14px radius, Card shadow, min 13.5rem tall) shows the type label, "Do first" on the first, a status pill when in progress or late, and a check at the top right; the title (up to three lines, the whole card is the open target); the course; two lines of the brief, or an italic fallback ("No brief from Canvas…", or "Your own task" for the student's own); a second reason when there is one; and a foot with the date slip and the priority mark. The first card has a blue edge and Start focus. On a laptop three cards fit across, with arrow buttons when there are more; on a phone the deck swipes sideways and snaps, one card at 84% width. Cards rise in 40ms apart; hover lifts 2px; a finished card shrinks away and the deck closes the gap. When today's work is done the deck gives way to the cleared line ("The desk is clear.") and a link to get ahead.

### Priority Mark
Three small bars and a word: High (red, three bars), Medium (orange, two), Low (one quiet bar). It follows the ranking's urgency, never a number the student has to set.

### Today's blocks
Below the briefing, Today answers three questions in titled sections (US-48): **Up next** (the deck of task cards, then "After that" in catalogue rows), **Exams to study for**, and **How your courses are going**. The last has one hairline line per course with open work or grades: the course icon and name in `ink` 500, the done count in tabular numerals with the progress hairline, and the grade ("Grade" from Canvas, else "Average" of known grades) on the right, or "No grade yet" in `faint`. An "All courses" link sits at the right of its section title. On phones the progress and grade drop to a second line.

### Briefing
A mono dateline (the real date and a greeting), the Literata headline stating the situation only ("2 deadlines in the next 48 hours."), and up to a few `quiet` lines each led by a 14px icon. The deck below names the tasks, so the headline does not repeat them.

### Navigation
- **Sidebar:** the Aryon logo (mark and wordmark); a search trigger with its Ctrl/Cmd K keys; five views (Today, Week, Focus, Courses, Settings) plus New task, each 2.125rem tall with a 17px Lucide icon, `quiet` text, and a kbd key hint that appears on hover or focus. The current view is `shelf` with `ink` text and an accent icon. Today carries a mono count of tasks due today. The foot holds sync status (dot plus "Synced with Canvas", "Sample data" or "Simulated Canvas data", and when it last updated), then refresh, alerts and theme icon buttons.
- **Phone:** top bar and tab bar as in Layout. The current tab is `accent`; others `faint`; labels 0.6875rem.
- **Keyboard:** Ctrl/Cmd+K toggles the palette anywhere; outside text fields 1–5 open views, N adds a task, / searches, ? opens the shortcuts in Settings. Disabled in Focus.

### Task Peek
Everything about one task and every action on it, in `app/ui/task-panel.tsx`. It is a **center peek**, like Notion's: a small card in the middle of the page (up to 44rem wide and 86dvh tall, 16px radius, Pop shadow) over the blurred veil. It looks the same on a laptop and a phone (12px margins on a phone), and every place that opens a task uses it: Today's cards and rows, exams, Week cards, Courses, alerts and the palette. It grows out of the card or row that was opened (a clip-path from that element's rectangle to the peek, 340ms); closing fades and shrinks it. The page behind is inert; focus moves to the title and returns on close; Escape, the close button or a tap on the blur closes it.
- **Head:** course / type breadcrumbs and a close button, over a hairline.
- **Top:** check and title with the reasons, then Start focus and Mark as done (Mark not done once done).
- **Facts:** a hairline-bounded property list in two columns (one on a narrow phone): status, priority, due with "how soon", course, type, work-on day, focus time, source.
- **Body:** the brief, instructions and submission requirements from Canvas at 65ch (or a dashed "No brief from Canvas" note); **Your notes**, saved to this browser as the student types; steps with a day each; Open in Canvas when Canvas gives a link; Edit and a two-step Delete for the student's own tasks.

### Language
English by default; Spanish can be chosen in Settings (the first setting), on the welcome screen, and from the command palette. The choice is saved in this browser and sets `<html lang>` before the first paint. Every word the interface shows lives in `lib/i18n.ts`, once per language, with the same shape in both; components read it through `useT()` (`app/ui/lang.tsx`) and rule modules through `msg()`. Dates use the language's locale. Error messages from the server are translated when known. Canvas content is never translated.

### Command Palette
A cmdk dialog 12dvh from the top, up to 40rem wide, `raised` with a hairline border, 12px radius and the Pop shadow, over a 40% green-black overlay; it pops in over 220ms from 98% scale. The input is 3.25rem tall at 1rem. Groups (Go to, Tasks, Actions, or New task while adding) have `faint` 0.75rem 600 headings. Items are 2.5rem with a 16px icon; the selected item is `shelf` with an accent icon; meta (course icon, mono date, kbd) sits on the right. In add mode it parses plain language (dates, times, #course) and previews the result before adding. A foot row shows ↑ ↓, ↵ and Esc keys.

### Alerts Popover
A 22rem `raised` popover (12px, Pop shadow) beside the sidebar foot, or full width under the top bar on a phone. A `quiet` heading, then alerts as buttons with a bell in `urgent` (overdue, absence) or `soon` (exam). Items arrive one after another, 40ms apart. Escape or a click outside closes it.

### Toast
One at a time, inverted: `ink` background, `paper` text, 10px radius, Pop shadow, centred above the tab bar (or the content column on desktop). An action button (Undo, Open) sits in a 16% paper tint. It stays 10 seconds and pauses while hovered or focused.

### Focus Room
A full-screen `sunken` room: a mono phase line and Leave focus (Esc) at the top; the task in Literata with its course and slip; the timer ring; Reset, Start/Pause (primary, with a Space key hint) and Skip; the task's steps; and a foot with today's and this task's focus minutes as Number Tickers that count to each new value in 600ms. Finishing the task says "The desk is clear."

### Timer Ring
The Focus clock itself: a 17rem (max 70vw) circle with a 3-unit `rule` track and an `accent` bar (round cap) that fills clockwise from the top; `green` during breaks. The clock sits inside in the Clock style with a `quiet` mono status below.

### Course Section
A course is a `<details>` row: chevron, course icon and name with "Next: … · date", done count and progress hairline, and grade, on a 3.75rem summary with a hairline below. Open, it shows open work as catalogue rows, grades, and absences, indented to the name.

### Progress Hairline
A 5rem × 3px track in `rule` with a `green` fill (220ms width change); `urgent` when an absence limit is reached. Used only for course progress and the absence meter.

### Theme Switch
The theme toggle opens the new room as a circle growing from the pressed control (View Transitions, 420ms, ease-out). It falls back to an instant switch when the browser lacks view transitions, when reduced motion is on, or when the switch would not change the look. The browser chrome colour follows the room (`#f9fafd` light, `#0e1428` dark).

### Motion
- **Easing:** `cubic-bezier(0.16, 1, 0.3, 1)` everywhere (`--ease-out`, and the same curve in Motion).
- **Durations:** 150ms (`--fast`) for hover, border and colour; 220ms (`--base`) for panels, the palette, the switch, rows entering and leaving, and the check stroke; 220ms for a week change; 360ms for a card rising in; 180ms for Settle (each view arrives from 60% opacity and 4px down, no blur); a spring (stiffness 420, damping 40) for the phone sheet, which slides up from the bottom and closes when pulled down by its handle; 320ms between ticking a check and the task leaving, so the tick is seen; 420ms for the theme reveal; 600ms for number tickers.
- **Peek:** grows from the card that opened it (clip-path, 340ms, the shared ease); content follows 80ms later. Closing fades and shrinks to 98% in 140ms.
- **Done:** ticking a task off sends 22 small pieces of confetti in the logo colours from the control that did it (Web Animations, about a second, removed after), then the toast with Undo. Status and progress update at once and are saved.
- **Loading:** while the saved state loads, the logo mark breathes over skeleton lines and three skeleton cards (a 1.4s shimmer).
- **Reduced motion:** Motion runs with `reducedMotion="user"`; the check, Settle, the cards and the peek switch to opacity-only; confetti is skipped; skeletons stop shimmering; the theme switch is instant; and a global rule cuts every CSS animation and transition to 0.01ms.

## Do's and Don'ts

### Do:
- **Do** list items as hairline catalogue rows: check, title block, date slip, separated by a 1px `rule`.
- **Do** put every date, time, count and duration in Geist Mono with tabular figures, and right-align task dates in the slip column.
- **Do** keep the logo blue for selection, the primary action and today; use one primary button per region.
- **Do** show course identity as the course's line icon in its hue plus the course name.
- **Do** set reasons as plain words joined by " · ", coloured only by their tone.
- **Do** reserve Literata for the daily headline and one-line room titles.
- **Do** keep the deck short (five cards at most) and give the first card the only primary button on it.
- **Do** put every word of the interface in `lib/i18n.ts`, in both languages, and leave Canvas content as it is.
- **Do** keep every token as a `light-dark()` pair in `app/globals.css`, and pair every animation with a reduced-motion path.
- **Do** use Lucide icons at 13–20px, always next to words or with an accessible label.

### Don't:
- **Don't** wrap list items in bordered or shadowed cards; only Today's deck, Week's calendar cards and overlays are raised surfaces.
- **Don't** set reasons or courses as filled or outlined pills; the type label and the status pill are the only filled tags.
- **Don't** use emoji as icons or course markers.
- **Don't** add a second accent colour, or use red for anything but late and due within a day.
- **Don't** use uppercase or letter-spaced labels, or a small label above a heading that only names the section.
- **Don't** add progress bars, gauges or rings beyond the course progress hairline, the absence meter and the Focus timer ring.
- **Don't** give page content a shadow other than task cards; depth on the page is tone.
- **Don't** use cream or warm paper for the light room; it is cool near-white, and the dark room is the logo navy.
- **Don't** hard-code interface text in a component, or mix languages on one screen.
- **Don't** add Tailwind or shadcn; components borrowed from Magic UI are rebuilt in the project's CSS and Motion.

### Recorded deviations
- **Progress hairline and absence meter.** The thesis refuses meters, but the accepted user story US-51 requires a progress bar, so the course progress hairline and the absence meter stay, drawn as 3px hairlines rather than chunky bars.
- **Focus timer ring.** A circular progress ring is kept in Focus because the ring is the clock itself; the user asked for Magic UI's animated circular progress there. It is not a pattern for anywhere else.
- **Calendar cards and coloured labels.** The student asked for Week to follow a Notion-style calendar: tasks as cards with a status pill and a coloured type label. Week therefore uses raised cards, and the type label and status pill are filled tags. Today and Courses keep the hairline rows, with the type label added to each row.
- **No course emoji.** Course emoji were dropped because emoji may not be used as icons. US-52 asks for a colour and an icon per course, so each course gets a Lucide line icon drawn in its hue from `lib/course-identity.ts` (16 icons, eight base hues, then golden-angle steps).
- **Task cards on Today.** The student asked for interactive task flashcards on the main dashboard, so Today now opens on a short deck of raised cards. Rows remain for everything after the deck.
- **Translucent task preview.** US-50 asks for a semi-transparent preview, so the Week hover preview is the one surface with a backdrop blur. It is not a pattern for anywhere else.
