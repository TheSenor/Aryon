---
name: Aryon
description: Your Canvas deadlines, ranked and planned, in one calm place.
colors:
  paper: "light-dark(oklch(0.962 0.009 170), oklch(0.188 0.024 182))"
  raised: "light-dark(oklch(0.992 0.004 170), oklch(0.224 0.027 182))"
  sunken: "light-dark(oklch(0.948 0.01 170), oklch(0.162 0.021 182))"
  shelf: "light-dark(oklch(0.935 0.013 172), oklch(0.205 0.026 182))"
  rule: "light-dark(oklch(0.885 0.012 172), oklch(0.3 0.024 182))"
  rule-strong: "light-dark(oklch(0.8 0.016 172), oklch(0.38 0.026 182))"
  ink: "light-dark(oklch(0.235 0.03 185), oklch(0.945 0.01 170))"
  quiet: "light-dark(oklch(0.46 0.026 182), oklch(0.76 0.02 175))"
  faint: "light-dark(oklch(0.5 0.022 180), oklch(0.62 0.02 178))"
  accent: "light-dark(oklch(0.46 0.13 258), oklch(0.74 0.115 252))"
  accent-ink: "light-dark(oklch(0.985 0.01 258), oklch(0.18 0.04 258))"
  accent-wash: "light-dark(oklch(0.93 0.035 255), oklch(0.29 0.055 255))"
  green: "light-dark(oklch(0.5 0.095 172), oklch(0.76 0.1 170))"
  green-wash: "light-dark(oklch(0.92 0.035 172), oklch(0.27 0.045 175))"
  urgent: "light-dark(oklch(0.52 0.165 30), oklch(0.74 0.14 35))"
  urgent-wash: "light-dark(oklch(0.94 0.03 30), oklch(0.27 0.05 30))"
  soon: "light-dark(oklch(0.5 0.11 70), oklch(0.8 0.11 80))"
  lamp: "light-dark(oklch(1 0 0 / 0.95), oklch(0.31 0.045 178 / 0.85))"
typography:
  display:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "clamp(1.5rem, 1.2rem + 1.4vw, 2.125rem)"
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
  task-panel:
    backgroundColor: "{colors.raised}"
    width: "25rem"
---

# Design System: Aryon

## Overview

**Creative North Star: "The Reading Room"**

Aryon is a quiet university reading room. One desk is lit for the task in hand; everything else is shelved in hairline catalogue rows and stays calm until it is needed. The room is green-grey paper by day and deep marine green-black at night, never cream. One colour does the pointing: buckram blue, the cloth of a library binding, marks the selection, the primary action and today. Dates and numbers are stamped in Geist Mono in a right-hand "date-due slip" column, the way a library book carries its return date.

Density is that of a working list, not a dashboard. Items are rows separated by 1px rules, never bordered cards; a course is a small coloured spine square and its name in words; the reason a task ranks where it does is a line of plain words joined by a middle dot, never a set of pills. Literata, a reading serif, is held back for the daily headline and a few one-line room titles (Focus, Import, "The desk is clear."), so it reads as a voice rather than a decoration.

Light is the one atmospheric device. A soft radial "lamp pool" with a fine grain sits behind the task on the desk, behind the Focus room and behind the Import screen. When today's work is finished the lamp turns down and the desk says so. Motion is short, eased and always tied to a change of state; with reduced motion it stops.

**Key Characteristics:**
- Reading-room green shell in both modes, buckram blue as the single accent.
- Hairline catalogue rows (1px `rule`) instead of cards; no row has its own border box.
- A right-aligned mono date-due slip on every task row.
- Course identity as a 7px spine square in the course hue plus the course name; no emoji.
- Reasons set as plain words joined by " · ", coloured only by tone.
- Literata only for the daily headline and one-line room titles.
- The lamp pool (radial light plus grain) marks the one place to look; it dims when the work is done.
- Keyboard first: Ctrl/Cmd+K palette, single-key views, visible key hints on hover.

## Colors

A cool, low-chroma green-grey room with one saturated blue, and three state colours that only appear when something is done, close or late.

### Primary
- **Buckram Blue** (`accent`): the only accent. Primary buttons, the selected nav icon and active phone tab, today's number in the Week view, the focus ring, the caret and native `accent-color`, the "plan" reason tone, the "Yours" mark, the Focus timer ring during focus, and the Highlight band under the task named in the headline (at 42% mix). Its paired text colour is **Buckram Ink** (`accent-ink`).
- **Buckram Wash** (`accent-wash`): a pale tint of the accent for the selected row (the task open in the panel), a day or tray under a drag, planned chips in the Week view, text selection and the 3px input focus halo.

### Secondary
- **Marine Green** (`green`): done. The filled check, the course progress hairline, the break phase of the timer ring, the "Canvas connected" status dot. **Marine Wash** (`green-wash`) is its tint.

### Tertiary
- **Due-Date Stamp Red** (`urgent`): late or due within 24 hours, and nothing else. The slip and its "when" line on urgent rows, urgent reasons, the alerts dot, overdue and absence alerts, the absence meter at its limit, destructive confirmation. **Stamp Wash** (`urgent-wash`) is its tint.
- **Library Ochre** (`soon`): due within 72 hours, exams, a heavy day, the sample-data status dot.

### Neutral
- **Reading-Room Paper** (`paper`): the page background in both modes. Also the text colour on inverted surfaces (toast, filled check).
- **Raised Leaf** (`raised`): buttons, inputs, the command palette, the task panel, popovers.
- **Sunken Stack** (`sunken`): the sidebar, the Focus room, inline forms, segmented control wells.
- **Shelf** (`shelf`): hover and the current nav item.
- **Hairline** (`rule`): every row separator, section underline and panel edge. **Strong Hairline** (`rule-strong`) is for control borders, unchecked checks, kbd keys and scrollbars.
- **Ink** (`ink`), **Quiet** (`quiet`), **Faint** (`faint`): primary text, secondary text (sub-lines, labels, datelines), tertiary text (counts, placeholders, done titles).
- **Lamp** (`lamp`): the centre of the lamp pool; white at 95% by day, a lifted marine green at 85% by night. It fades to `lamp-edge` (the same colour at 0 alpha). The phone top bar and tab bar use `bar`, which is `paper` at 92% alpha with a 10px backdrop blur.

### Named Rules
**The One Blue Rule.** Buckram blue is the only accent. If a second element on a screen wants to be blue, one of them is wrong.

**The Stamp Rule.** Red means late or due within a day. It never decorates, never marks a category, and never appears on a calm screen.

**The Two Rooms Rule.** Every colour is a `light-dark()` pair and is defined once in `app/globals.css`. Components never branch on theme; they read the token.

## Typography

**Display Font:** Literata (with Georgia, serif), weights 400 and 500
**Body Font:** Geist (with ui-sans-serif, system-ui, sans-serif), stylistic sets `ss01` and `cv11`
**Label/Mono Font:** Geist Mono (with ui-monospace, monospace), tabular figures

**Character:** Geist is the room's clear, neutral signage; Geist Mono is the date stamp; Literata is the one reading voice that speaks a sentence a day.

### Hierarchy
- **Display** (Literata 500, clamp(1.5rem → 2.125rem), 1.2, -0.02em, max 30ch): the Today briefing headline only. Room titles share the family at their own sizes: the Import title (clamp 1.75rem → 2.5rem, 1.15), the Focus task title (clamp 1.375rem → 1.875rem, 1.25), the cleared-desk line (1.25rem, 1.4) and the wordmark (600, 1.0625rem).
- **Headline** (Geist 600, 1.375rem, -0.02em): page titles on Week, Courses and Settings.
- **Title** (Geist 600, 1.25rem, 1.3, -0.02em): the task on the desk and the task panel heading.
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

- **Desktop (≥1024px):** a 15rem fixed sidebar on `sunken` with a right hairline; the main column has 2.5rem top and 3rem side padding. Pages cap at 46rem and centre (`.page`); the Week view is full width (`.page.wide`). When a task is open, the main column reserves 25rem on the right for the task panel so the list stays usable.
- **Phone and tablet (<1024px):** the sidebar is replaced by a sticky top bar (wordmark, search, alerts, settings) and a fixed five-slot tab bar (Today, Week, a round accent add button, Focus, Courses), both translucent paper with a 10px blur and safe-area padding. Main padding is 1.25rem by 1rem with 6.5rem at the bottom to clear the tab bar.
- **Week:** days stack as hairline-separated rows below 768px; from 768px they become seven columns with hairline column rules (min 18rem tall). The unplanned tray sits under the grid and moves to a 15rem column beside it at ≥1600px.
- **Settings:** label and control sit side by side; below 640px the control stacks under the label.
- **Rhythm:** sections are 2.25rem apart; rows are at least 3.25rem tall with 0.55rem vertical padding; page heads take 1.75rem below them; the briefing takes 1.5rem. Rows bleed 0.5rem into the gutter so their hover fill lines up with the text column.
- **Hover-free devices:** key hints in the sidebar are hidden under `(hover: none)`.

## Elevation & Depth

The room is flat. Depth comes from tone (`sunken` sidebar and Focus room under `raised` controls) and from light (the lamp pool), not from shadows. Shadows appear only on things that float above the page: the task panel, popovers, the command palette and toasts. All shadows are tinted toward the room's green-blue, never neutral black.

### Shadow Vocabulary
- **Panel** (`box-shadow: 0 1px 2px oklch(0.2 0.03 190 / 0.06), 0 12px 32px -8px oklch(0.2 0.03 190 / 0.18)`): the side panel at ≥1024px.
- **Pop** (`box-shadow: 0 2px 4px oklch(0.2 0.03 190 / 0.08), 0 24px 48px -12px oklch(0.15 0.03 190 / 0.32)`): the bottom sheet, command palette, alerts popover and toasts.
- **Pressed segment** (`box-shadow: 0 1px 2px oklch(0.2 0.03 190 / 0.12)`): the selected option in a segmented control, and the switch knob.

### The Lamp Pool
A radial gradient from `lamp` to `lamp-edge`, overlaid with a fine SVG fractal-noise grain (4.5% alpha) so it reads as light rather than rings. On Today it sits behind the desk (60% × 75% ellipse at 30% 45%, masked to fade out); in Focus it fills the room (42rem × 32rem at 50% 42%); on Import it sits behind the start card. When today's work is done, the Today lamp animates to 0.3 opacity (1200ms after a 200ms delay) and the desk reads "The desk is clear." In Focus the lamp drops to 0.35 while the timer is paused or the task is finished.

### Named Rules
**The Flat Room Rule.** Nothing on the page casts a shadow. Only overlays that sit above the page do.

**The One Lamp Rule.** One lamp pool per view, behind the one thing to look at. The rest of the room is unlit, and rows below the desk drop to 86% ink.

## Shapes

Gently rounded, never soft. Controls, inputs, nav items, palette items and inline forms use 8px; small chips, segmented options and focus outlines use 5px; kbd keys use 4px with a 2px bottom border so they read as keys. Floating surfaces go a step rounder: toasts 10px, the palette and alerts popover 12px, the phone sheet 14px on its top corners only. Full rounds are reserved for things that are round by nature: the circular check, the switch, the round add button in the tab bar, today's day number and status dots. The course spine is a 7px square with 2px corners. Catalogue rows have no radius and no border box; only their bottom hairline.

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
A 7px spine square in `oklch(0.62 0.12 <hue>)` followed by the course name in `quiet` (max 18ch, ellipsis). The hue comes from `lib/course-identity.ts` by the course's import order; courses without a hue and "No course" get a `rule-strong` spine. The short form (palette) shows the spine only.

### Type Label
The kind of work, from `lib/task-types.ts`: Exam, Presentation, Project or Assignment. The title suggests it (English and Spanish words, a Canvas quiz is always an exam) and the student can change it in the task panel. Set as a filled tag, 4px radius, 0.75rem 500, padding 0.05rem 0.4rem. Each type has one hue `--h` (exam 27, presentation 58, project 340, assignment 228); the background is `light-dark(oklch(0.925 0.05 h), oklch(0.4 0.085 h))` and the text `light-dark(oklch(0.4 0.13 h), oklch(0.95 0.03 h))`, at least 6.7:1 in both themes. It sits after the course in every row, on the desk, in Week cards and in the panel's Marks.

### Status Pill
Where the work stands: Not started, In progress (a step ticked off or focus time logged), Done or Late. A fully rounded pill with a 6px dot in the text colour, 0.75rem 500. Not started is grey-green (`oklch(0.905 0.01 175)` / `oklch(0.33 0.014 180)` with `quiet` text); In progress uses `accent-wash` and `accent`, Done `green-wash` and `green`, Late `urgent-wash` and `urgent`. Shown on Week cards and in the task panel.

### Week Card
Week is a seven-column calendar in one bordered grid (`rule`, 8px radius), weekday names above it, the date number at the top right of each day and today's number in an `accent` circle; past days are tinted `sunken`. Each task is a raised card (`raised`, 1px `rule`, 8px radius, padding 0.55rem 0.6rem) with the same facts in the same order: check and title (600, up to three lines), course tag in `ink`, status pill, days left with the time in mono 0.6875rem on the right, type label. Planned work has a dashed accent border; all-day events and steps sit flat without a background. Columns keep at least 9rem and the week scrolls sideways when the panel narrows it. On phones the days stack and the cards run full width.

### Reasons
Why a task ranks where it does, as a single line of plain words in 500 weight, 0.8125rem, joined by a `faint` middle dot with 0.4rem either side. Words take their tone colour: `urgent`, `soon`, `accent` for a plan, otherwise `quiet`. No backgrounds, borders or pills.

### The Desk
The first task of the day on Today, under the lamp pool: a circular check, the title at Title size (opens the panel), course, slip and marks in a meta line, the reasons line, then Start focus (primary) and Details and steps (default). It swaps with a short rise (260ms). When today's work is done it becomes the clear desk: a Literata line ("The desk is clear. Today's work is done.") and a link to get ahead on the next task, while the lamp dims.

### Briefing
A mono dateline (the real date and a greeting), the Literata headline, and up to a few `quiet` lines each led by a 14px icon. When the headline names the desk task, a Highlight band (the accent at 42%, 0.32em tall, at 88% of the line) draws under its words once, 700ms after a 250ms delay, on every wrapped line.

### Navigation
- **Sidebar:** Literata wordmark with the lamp mark in `accent`; a search trigger with its Ctrl/Cmd K keys; five views (Today, Week, Focus, Courses, Settings) plus New task, each 2.125rem tall with a 17px Lucide icon, `quiet` text, and a kbd key hint that appears on hover or focus. The current view is `shelf` with `ink` text and an accent icon. Today carries a mono count of tasks due today. The foot holds sync status (dot plus "Canvas connected", "Sample data" or "Simulated Canvas data", and when it last updated), then refresh, alerts and theme icon buttons.
- **Phone:** top bar and tab bar as in Layout. The current tab is `accent`; others `faint`; labels 0.6875rem.
- **Keyboard:** Ctrl/Cmd+K toggles the palette anywhere; outside text fields 1–5 open views, N adds a task, / searches, ? opens the shortcuts in Settings. Disabled in Focus.

### Task Panel
Everything about one task and every action on it. At ≥1024px it is a 25rem side panel on `raised` with a left hairline and the Panel shadow; the list beside it stays interactive. Below 1024px it is a bottom sheet (max 88dvh, 14px top corners, Pop shadow) over a scrim, and the page behind is made `inert` while it is open. Focus moves to the title on open and returns to where it came from on close; Escape closes it. Contents: check and title with reasons, a facts list (Source, Course, Due, Work on it, Focus time, Marks) in a 7rem label column, Canvas brief text at 65ch, steps as small rows with a mono day, Start focus and Mark done, and for the student's own tasks Edit and a two-step Delete. It enters with a 24px slide (side) or 40px rise (sheet) over 220ms.

### Command Palette
A cmdk dialog 12dvh from the top, up to 40rem wide, `raised` with a hairline border, 12px radius and the Pop shadow, over a 40% green-black overlay; it pops in over 220ms from 98% scale. The input is 3.25rem tall at 1rem. Groups (Go to, Tasks, Actions, or New task while adding) have `faint` 0.75rem 600 headings. Items are 2.5rem with a 16px icon; the selected item is `shelf` with an accent icon; meta (course spine, mono date, kbd) sits on the right. In add mode it parses plain language (dates, times, #course) and previews the result before adding. A foot row shows ↑ ↓, ↵ and Esc keys.

### Alerts Popover
A 22rem `raised` popover (12px, Pop shadow) beside the sidebar foot, or full width under the top bar on a phone. A `quiet` heading, then alerts as buttons with a bell in `urgent` (overdue, absence) or `soon` (exam). Items arrive one after another, 40ms apart. Escape or a click outside closes it.

### Toast
One at a time, inverted: `ink` background, `paper` text, 10px radius, Pop shadow, centred above the tab bar (or the content column on desktop). An action button (Undo, Open) sits in a 16% paper tint. It stays 10 seconds and pauses while hovered or focused.

### Focus Room
A full-screen `sunken` room under the lamp: a mono phase line and Leave focus (Esc) at the top; the task in Literata with its course and slip; the timer ring; Reset, Start/Pause (primary, with a Space key hint) and Skip; the task's steps; and a foot with today's and this task's focus minutes as Number Tickers that count to each new value in 600ms. Finishing the task says "The desk is clear." and dims the lamp.

### Timer Ring
The Focus clock itself: a 17rem (max 70vw) circle with a 3-unit `rule` track and an `accent` bar (round cap) that fills clockwise from the top; `green` during breaks. The clock sits inside in the Clock style with a `quiet` mono status below.

### Course Section
A course is a `<details>` row: chevron, spine and name with "Next: … · date", done count and progress hairline, and grade, on a 3.75rem summary with a hairline below. Open, it shows open work as catalogue rows, grades, and absences, indented to the name.

### Progress Hairline
A 5rem × 3px track in `rule` with a `green` fill (220ms width change); `urgent` when an absence limit is reached. Used only for course progress and the absence meter.

### Theme Switch
The theme toggle opens the new room as a circle growing from the pressed control (View Transitions, 420ms, ease-out). It falls back to an instant switch when the browser lacks view transitions, when reduced motion is on, or when the switch would not change the look. The browser chrome colour follows the room (`#f1f6f4` light, `#10201e` dark).

### Motion
- **Easing:** `cubic-bezier(0.16, 1, 0.3, 1)` everywhere (`--ease-out`, and the same curve in Motion).
- **Durations:** 150ms (`--fast`) for hover, border and colour; 220ms (`--base`) for panels, the palette, the switch, rows entering and leaving, and the check stroke; 260ms for the desk swap; 320ms for Settle (each view arrives from 35% opacity, 6px down and a 3px blur); 420ms for the theme reveal; 600ms for number tickers; 700ms for the Highlight band; 1200ms for the lamp turning down.
- **Reduced motion:** Motion runs with `reducedMotion="user"`; the check, Settle and the panel switch to opacity-only or no animation; the theme switch is instant; and a global rule cuts every CSS animation and transition to 0.01ms.

## Do's and Don'ts

### Do:
- **Do** list items as hairline catalogue rows: check, title block, date slip, separated by a 1px `rule`.
- **Do** put every date, time, count and duration in Geist Mono with tabular figures, and right-align task dates in the slip column.
- **Do** keep buckram blue for selection, the primary action and today; use one primary button per region.
- **Do** show course identity as the 7px spine square in the course hue plus the course name.
- **Do** set reasons as plain words joined by " · ", coloured only by their tone.
- **Do** reserve Literata for the daily headline and one-line room titles.
- **Do** put the lamp pool behind the one thing to look at, and dim it when the work is done.
- **Do** keep every token as a `light-dark()` pair in `app/globals.css`, and pair every animation with a reduced-motion path.
- **Do** use Lucide icons at 13–20px, always next to words or with an accessible label.

### Don't:
- **Don't** wrap list items in bordered or shadowed cards; only overlays (panel, palette, popover, toast) and Week's calendar cards are raised surfaces.
- **Don't** set reasons or courses as filled or outlined pills; the type label and the status pill are the only filled tags.
- **Don't** use emoji as icons or course markers.
- **Don't** add a second accent colour, or use red for anything but late and due within a day.
- **Don't** use uppercase or letter-spaced labels, or a small label above a heading that only names the section.
- **Don't** add progress bars, gauges or rings beyond the course progress hairline, the absence meter and the Focus timer ring.
- **Don't** give page content a shadow; depth on the page is tone and lamp light.
- **Don't** use cream or warm paper for the light room; it is a cool green-grey.
- **Don't** add Tailwind or shadcn; components borrowed from Magic UI are rebuilt in the project's CSS and Motion.

### Recorded deviations
- **Progress hairline and absence meter.** The thesis refuses meters, but the accepted user story US-51 requires a progress bar, so the course progress hairline and the absence meter stay, drawn as 3px hairlines rather than chunky bars.
- **Focus timer ring.** A circular progress ring is kept in Focus because the ring is the clock itself; the user asked for Magic UI's animated circular progress there. It is not a pattern for anywhere else.
- **Calendar cards and coloured labels.** The student asked for Week to follow a Notion-style calendar: tasks as cards with a status pill and a coloured type label. Week therefore uses raised cards, and the type label and status pill are filled tags. Today and Courses keep the hairline rows, with the type label added to each row.
- **No course emoji.** Course emoji were dropped because emoji may not be used as icons. Course identity is the hue from `lib/course-identity.ts` (eight base hues, then golden-angle steps), shown as the spine square.
