# Fika — Design Decisions and Heuristic Evaluation

## Who we designed for

Fika is for college students in recruiting season who are tracking dozens of job and internship applications at once. They check the app in short bursts, usually between classes, and they want to know right away what needs attention. Our design goal follows from that: **open the app and know within a few seconds what to do this week.**

## Design decisions

### 1. A Kanban board as the main view
Each application is a card, and each stage is a column: Wishlist, Applied, OA / Assessment, Interviewing, Offer, Rejected. Students already think of recruiting as a pipeline, so the board matches how they think about it (Nielsen: *match between system and the real world*). Dragging a card to the next column is faster than editing a spreadsheet cell, and the column counts show the state of the whole search at a glance.

### 2. "This Week" at the top of the dashboard
The first thing on the dashboard is a strip of deadlines, interview rounds and reminders due in the next 7 days, sorted by date and labeled "Today", "Tomorrow" or "In N days". This addresses the main problem from our proposal, missed deadlines and follow-ups, so we put it before the board rather than in a separate page. The strip is hidden when nothing is due, so it never takes up space without a reason.

### 3. Recruiting seasons
Students apply in waves (fall internships, spring new grad), so each season has its own board, and users switch seasons from the navigation bar. A single flat list would mix old, finished applications with active ones.

### 4. Cards show only what you need to decide what to do next
A card shows the company initial, company, position, a type badge (Internship / New grad / Co-op, each with its own color), location, and one deadline line whose wording depends on the stage: "Apply by" in Wishlist and Applied, "OA due" for assessments, "Final interview" for interviews, "Decide by" for offers. Small counters show how many interview rounds, documents and open reminders the application has. Everything else is in the detail view, which opens when you click the card (Nielsen: *aesthetic and minimalist design*).

### 5. Rejected is a column, but it is quiet
The Rejected column keeps a full record of every application, which students use to reflect and to avoid reapplying blindly. Rejected cards do not show a deadline line and never appear in "This Week", because nothing needs to be done for them. That keeps the urgent views focused on actionable items.

### 6. Filters that matter to students
Above the board: a search box (company, role or city), one-click pills for application type, and a location dropdown built from the user's own locations. Type and location were the filters our proposal identified as most important to students, and generic trackers usually do not offer them.

### 7. Visual style
- A warm off-white background (`#F5F0E8`) with white cards and a dark green accent (`#2D4F3F`) for primary actions. The calm palette suits a stressful topic, and the single accent color makes the main actions easy to find.
- Each stage has its own color dot (gray, blue, purple, amber, green, red), so users can recognize columns without reading the labels.
- System fonts (`-apple-system`, Segoe UI, Roboto) for fast loading and a native feel on every platform.

### 8. Responsive layout
- **Board:** columns keep a minimum width and the board scrolls horizontally on small screens instead of squeezing cards until the text is unreadable.
- **Under 768px:** the navigation bar wraps, the filters stack vertically, and modals take the full width with smaller padding.
- **Under 900px / 480px:** the sign-in page switches from a two-column layout to a single column, and headings and padding shrink.

### 9. Authentication designed for students
- "Keep me signed in" is optional: on a personal laptop the session lasts 7 days, and on a shared lab computer it ends when the tab closes.
- A wrong email and a wrong password show the same message, so the sign-in form does not reveal which emails have accounts.
- When a session expires, the user is sent back to the sign-in page with a message explaining why, instead of seeing broken requests.
- Details are in [AUTH.md](AUTH.md).

## Heuristic evaluation

During the November 17 class session, other teams evaluated our clickable prototype against Nielsen's 10 usability heuristics. The problems below were found in the evaluation and fixed in the revision (commit `050b925`).

| # | Problem found | Heuristic | Revision |
| --- | --- | --- | --- |
| 1 | Errors and confirmations used the browser's built-in `alert()` pop-ups. They look like a system warning, block the whole page, and do not match the app. | Consistency and standards; aesthetic and minimalist design | Replaced every `alert()` with **toast notifications**: small messages in the corner, styled like the app, that disappear on their own and can be dismissed. |
| 2 | Many actions gave no feedback. After adding a round, uploading a file, setting a reminder or dragging a card, users could not tell if it had been saved. | Visibility of system status | Every action now confirms itself with a toast, for example "Google moved to Interviewing", "File uploaded" or "Reminder set". Failures show a red error toast with the reason. |
| 3 | Deleting an application used the browser's `confirm()` ("Delete this application?"). It did not say what would be lost, and a mistaken click could not be undone. | User control and freedom; error prevention | A styled **confirmation dialog** with a red Delete button now names the company and states that its interview notes, documents and reminders will also be removed. After confirming, a toast with an **Undo** button appears for 5 seconds; the deletion is sent to the server only after that. |
| 4 | Creating a season used the browser's `prompt()`, which gave no hint about what to type and offered no way to recover from an empty or duplicate name. | Help and documentation; error prevention | A **"New season" dialog** explains why seasons exist, shows the example "e.g. Spring 2027", and disables "Create season" until a name is entered. Duplicate names show a clear error toast. |
| 5 | Leaving out required fields when adding an application triggered a pop-up and lost the user's focus. | Help users recognize, diagnose and recover from errors | The form stays open and an error toast says exactly what is missing ("Company and Position are required"). |

### What we learned
Most of the problems were not in the core flows (adding a card, dragging it, opening details) but in the moments between actions: confirming that something happened, warning before destructive steps, and recovering from mistakes. Fixing these did not add any new pages. It made the existing ones more trustworthy, which matters for an app that holds a student's deadlines.

## Changes after the evaluation that also follow from our proposal

- Added the **Rejected** column from our proposal, with the quiet behavior described in decision 5.
- Hardened authentication (see [AUTH.md](AUTH.md)): rate limiting on sign-in, per-user access checks on every application and document, and documents downloadable only by their owner.
