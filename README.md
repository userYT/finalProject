# Fika — Job Application Tracker

**Live app:** https://fika-tt7k.onrender.com/

Fika gives college students one place to track every job and internship application during recruiting season. It replaces the usual mix of emails, calendar invites and spreadsheets with a visual board and a "This Week" view that shows what needs attention right now.

> Hosted on Render's free tier: the first visit after a period of inactivity can take up to a minute while the server wakes up.

## The problem

Students often apply to dozens of companies at once. Deadlines end up in email, interview times in calendar invites, and everything else in a spreadsheet nobody updates. Past ten or fifteen applications, it becomes easy to forget which stage an application is at, miss a deadline, or skip a follow-up.

## Features

- **Kanban board.** Columns are Wishlist, Applied, OA / Assessment, Interviewing, Offer and Rejected. Drag a card to another column to change its status; the board updates at once and saves in the background (if saving fails, the card moves back).
- **Dates that say how soon.** Cards show the date that matters for their stage (Apply by, OA due, Interview, Decide by) and how far away it is, such as "In 3 days". Dates turn amber within a week and red within 2 days or when overdue.
- **Recruiting seasons.** Applications are grouped by season (for example, Fall 2026 or Spring 2027), because students apply in waves.
- **This Week.** A section at the top of the dashboard lists deadlines, interviews and follow-up reminders due in the next 7 days, sorted by urgency, with overdue reminders kept on the list.
- **Application details.** Click a card to move it along a stage bar (Wishlist → Applied → OA → Interview → Offer, or mark it rejected), edit the date and job posting link, keep notes for each interview round on a timeline, upload and download documents (such as the resume version you sent), and set follow-up reminders.
- **Season summary.** A strip above the board shows how many applications were submitted, how many are interviewing, how many offers came in, and the response rate.
- **Search and filters.** Search by company, position or location, and filter by type (Internship, New grad, Co-op) and by location.
- **Accounts.** Register and sign in with email and password, optionally stay signed in, and change your password or sign out from the account menu. Each user can see only their own data.
- **Responsive layout.** On desktop all six columns fit on screen. On phones the board becomes one vertical page with a section per stage, and dialogs open as bottom sheets with the Save button always in reach.
- **Accessible.** Text meets WCAG AA contrast, every control has a visible focus ring, Escape closes the top dialog, Enter opens a card, and Space picks a card up to move it with the arrow keys.

## How Fika differs from similar apps

| | Huntr / Teal | Spreadsheets / Notion | Fika |
| --- | --- | --- | --- |
| Free | Key features are paid | Yes | Yes |
| Setup | Some | Build it yourself | None: sign up and start adding applications |
| Recruiting seasons | No | Manual | Built in |
| Type and location filters | Limited | Manual | Built in |
| "This Week" overview | No | No | Yes |

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, `@hello-pangea/dnd` (drag and drop), Axios, Inter (bundled font) |
| Styling | Plain CSS with a shared set of design tokens (CSS variables) in `index.css` |
| Backend | Node.js, Express 5 (REST API) |
| Database | PostgreSQL (`pg`) |
| Auth | bcrypt password hashing, JWT, rate limiting (see [AUTH.md](AUTH.md)) |
| File uploads | Multer |
| Hosting | Render (web service + PostgreSQL) |

## Project structure

```
client/                React frontend (Vite)
  src/pages/           LoginPage, Dashboard
  src/components/      Board, ApplicationCard, ThisWeek, BoardStats, modals, Toast, Navbar
  src/context/         AuthContext (token storage and session checks)
  src/hooks/           useEscape (dialog stack), useMediaQuery
  src/utils/dates.js   Time-zone-safe date parsing and "In 3 days" labels
  src/stages.js        Stage names, colors and date labels
  src/index.css        Design tokens and shared button, input and dialog styles
  src/api.js           Axios instance; attaches the token and handles 401s
server/                Express backend
  routes/              auth, seasons, applications, documents
  middleware/          auth (401), ownsApplication (403), rateLimit (429)
  db/                  init.sql (schema), pool.js, init.js
```

## REST API

All routes except register and login require the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in and receive a JWT |
| GET | `/api/auth/me` | Return the current user |
| PUT | `/api/auth/password` | Change the password |
| GET / POST | `/api/seasons` | List or create seasons |
| DELETE | `/api/seasons/:id` | Delete a season |
| GET / POST | `/api/applications` | List or create applications |
| PUT / DELETE | `/api/applications/:id` | Update (including status) or delete an application |
| POST | `/api/applications/:id/rounds` | Add an interview round |
| DELETE | `/api/applications/:id/rounds/:roundId` | Delete an interview round |
| POST | `/api/applications/:id/reminders` | Add a reminder |
| PUT / DELETE | `/api/applications/:id/reminders/:remId` | Update or delete a reminder |
| POST | `/api/applications/:appId/documents` | Upload a document |
| GET | `/api/applications/:appId/documents/:docId/download` | Download a document (owner only) |
| DELETE | `/api/applications/:appId/documents/:docId` | Delete a document |

## Running locally

Requirements: Node.js 20 or later and PostgreSQL.

```bash
# 1. Create a database
createdb fika

# 2. Start the backend (port 5000)
cd server
cp .env.example .env    # then set DATABASE_URL and a long random JWT_SECRET
npm install
npm run dev             # creates the tables on first start

# 3. In a second terminal, start the frontend (port 5173; /api is proxied to 5000)
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Deployment (Render)

The app runs as a single Render web service: Express serves both the API and the built React app. The quickest setup is the Blueprint in [render.yaml](render.yaml): in Render choose **New + → Blueprint**, pick this repository and click **Apply**; it creates the web service and the database and generates `JWT_SECRET`.

To set it up by hand instead:

- **Build command:** `cd client && npm install --include=dev && npm run build && cd ../server && npm install` (`--include=dev` is needed because `NODE_ENV=production` would otherwise skip Vite)
- **Start command:** `cd server && node index.js`
- **Environment variables:** `NODE_ENV=production`, `NODE_VERSION=22`, `JWT_SECRET`, and `DATABASE_URL` (the Internal Database URL of the Render PostgreSQL instance)

Uploaded files are stored on the server's local disk. On Render's free tier this disk is reset on every redeploy or restart.

## Design and heuristic evaluation

We ran a heuristic evaluation of our prototype in class and revised the interface based on the findings (commit `050b925`). The main changes:

- Native browser `alert`, `confirm` and `prompt` dialogs were replaced with in-app confirmation and input modals that match the app's style.
- Toast notifications now report successes and errors, so users can see what each action did (visibility of system status).
- Deleting an application now shows a toast with an **Undo** option (user control and freedom, error recovery).

Later rounds added empty states, a loading skeleton, the season summary, keyboard and screen-reader support, a phone layout, and a full visual redesign: a shared design system, color used only for stage and urgency, a stage bar in the details view, and dates that show how soon they are.

The full design rationale and every evaluation finding are in [DESIGN.md](DESIGN.md).
