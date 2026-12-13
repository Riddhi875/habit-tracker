# Habit Tracker

A full-stack MERN app for building daily habits. Check in each day, watch your streak grow, and see how the week went on a chart.

**Problem it solves:** people drop habits because they can't see their consistency. This app shows the current streak and the last 7 days at a glance, and lets you fix a missed check-in.

## Features

- Add and delete habits (name validated: 2-60 characters)
- Check in for today, or correct any of the last 7 days with one click
- Current streak per habit (the streak stays alive until the day ends)
- Weekly analytics chart: completed check-ins per day, plus the week's completion rate
- Validation on both client and server, clear error messages, loading and empty states
- Centralised error handling (validation errors, bad IDs, bad JSON, unknown routes)

## Tech stack

| Layer | Tools |
|---|---|
| Database | MongoDB (Atlas) with Mongoose |
| Backend | Node.js, Express |
| Frontend | React 18, Vite, Recharts |
| Testing | Jest, Supertest |

## Architecture

```
habit-tracker/
├── server/
│   ├── server.js                 # connects to MongoDB, starts the app
│   ├── app.js                    # Express app (no DB dependency, so it is testable)
│   ├── models/Habit.js           # Mongoose schema + validation
│   ├── controllers/habitController.js
│   ├── routes/habitRoutes.js
│   ├── middleware/errorHandler.js
│   ├── utils/streak.js           # streak algorithm
│   ├── utils/dates.js            # date-key helpers (YYYY-MM-DD)
│   └── tests/                    # streak, model and API tests
└── client/
    └── src/
        ├── App.jsx               # state + data loading
        ├── components/           # HabitForm, HabitRow, WeeklyChart
        └── lib/                  # api.js (fetch wrapper), dates.js
```

Request flow: React component → `lib/api.js` → Express route → controller → Mongoose model → MongoDB. Errors travel back through `next(err)` to one central error handler.

### Key design decisions

- **Dates are stored as `YYYY-MM-DD` strings** in the user's local calendar day. The client sends its own "today" with each request, so streaks are correct in any timezone and don't drift around UTC midnight.
- **Streak algorithm** (`server/utils/streak.js`): put completed dates in a Set, start from today (or yesterday if today isn't done yet) and walk backwards one day at a time until a date is missing.
- **Route order:** `/analytics/weekly` is declared before `/:id` so Express doesn't read "analytics" as an ID.
- **`app.js` vs `server.js`:** splitting them lets tests import the app without connecting to a database.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/habits` | List habits with computed `streak` |
| POST | `/api/habits` | Create a habit `{ name }` |
| POST | `/api/habits/:id/toggle` | Toggle a day `{ date: "YYYY-MM-DD" }` (defaults to today) |
| DELETE | `/api/habits/:id` | Delete a habit |
| GET | `/api/habits/analytics/weekly` | Last 7 days: `{ date, completed, total }` |
| GET | `/api/health` | Health check |

All endpoints accept an optional `?today=YYYY-MM-DD` query parameter. Errors return `{ "message": "..." }` with 400 (validation / bad ID / bad date), 404, or 500.

## Setup and installation

Requirements: Node.js 18+ and a MongoDB database (free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or local MongoDB).

```bash
git clone https://github.com/Riddhi875/habit-tracker.git
cd habit-tracker
npm run install:all
cp server/.env.example server/.env      # then edit server/.env
```

Set `MONGO_URI` in `server/.env` (include a database name such as `/habitdb`).

## Running the app

Use two terminals:

```bash
npm run server     # API on http://localhost:5000
npm run client     # app on http://localhost:5173
```

Open http://localhost:5173.

## Testing

```bash
npm test
```

Runs 29 automated tests:
- **Streak logic:** consecutive days, gaps, today-not-done, month/year boundaries, duplicates
- **Model validation:** missing, too short, too long names; malformed dates (real Mongoose validation)
- **API behaviour:** list, create, toggle on/off, delete, weekly analytics, 400/404 error paths, route-order check (the database layer is mocked here)

### Manual test checklist

Fill in after running the app yourself:

| Workflow | Expected | Result |
|---|---|---|
| Add a habit | Appears in the list, streak 0 | |
| Add a 1-character name | Inline error, nothing saved | |
| Click today's cell | Cell fills, streak 1, chart bar rises | |
| Click yesterday's cell as well | Streak 2 | |
| Click a filled cell again | Check-in removed, streak and chart update | |
| Refresh the page | Data persists (check Atlas) | |
| Delete a habit | Removed from list and chart | |
| `GET /api/habits/badid/toggle` style bad ID (POST `/api/habits/badid/toggle`) | 400 "Invalid ID" | |
| Stop the server, reload the page | Error banner is shown | |

## Screenshots

Add yours to `screenshots/` and link them here:

![App](screenshots/app.png)
![Tests](screenshots/tests.png)
![Database](screenshots/database.png)

## Known limitations

- No authentication: all habits are shared globally (the data model would gain a `user` field when auth is added).
- Check-in history is not paginated; the UI shows the last 7 days only.
- The weekly chart shows totals across all habits, not a per-habit breakdown.
- API tests mock the database layer; end-to-end behaviour against a live MongoDB was verified manually.
- Streaks only count the current run; longest-streak history is not tracked.

## AI development experience: Code0

I used the **Code0 VS Code extension** while building and reviewing this project.



### Task 1: <Understanding and verifying the streak algorithm>
- **Asked Code0: Explain how calcStreak in server/utils/streak.js works step by step, and list edge cases it might get wrong.** 
- **What it produced: calcStreak counts consecutive completed date keys, starting from either today or yesterday:

It puts completions into a Set, so duplicate keys have no effect and lookups are efficient.
If the set contains today, it starts there. Otherwise, it starts at yesterday using shiftKey(today, -1).
While the set contains the cursor date, it increments the streak and shifts back one day.
It stops at the first missing date and returns the count. So a missed day breaks the streak; future completions aren’t counted.
Potential edge cases: It expects completions to be iterable—null or a plain object will throw—and matches values exactly, so non-string or differently formatted dates won’t match. It doesn’t validate today; an invalid date can cause shiftKey to throw. It also trusts the caller to supply the intended calendar day: if today comes from a different timezone or is stale, the count may be off. Finally, if today is missing and yesterday is also missing, it returns 0 even if there are older completions; that follows the current-streak rule.** 
- **What I verified myself: Read server/utils/streak.js and traced the algorithm by hand with completions ['2026-12-13', '2026-12-12'] and today 2026-12-13: today is in the set, so the count starts at 1, yesterday is also in the set (2), and the day before is missing, so the streak is 2.
Ran npm test and confirmed the streak suite covers consecutive days, today not yet done, a gap, an empty list, duplicate dates, and a month/year boundary, and that all 29 tests pass.
Compared Code0's explanation against the code line by line. It's explanation matched.** 
- **Outcome: Code0's explanation matched my hand trace and the existing tests. I made no code changes, and I can now explain the algorithm without the tool.** 

### Task 2: <Reviewing the toggle endpoint for bugs and validation gaps>
- **Asked Code0: Review the toggle function in server/controllers/habitController.js for bugs and missing validation.** 
- **What it produced: Findings

Explicit invalid dates can silently toggle today. req.body.date || today treats "", null, false, and 0 as if no date was supplied. If omission is allowed, distinguish an absent date property from a supplied invalid value and return 400 for the latter.
Missing or malformed body shapes can produce surprising results. The handler assumes req.body exists and has a date property. With Express 5, a request without a parsed body can leave it undefined, causing a TypeError that becomes a 500; some other JSON shapes, such as arrays, can instead fall through and toggle today. Validate that the body is an object before reading it.
The future-date check trusts a client-controlled today. resolveToday(req) accepts a valid ?today= value, and the handler uses it to set the future limit. A caller can move that reference forward and submit future dates. If this check is meant to enforce a real date boundary, the reference must be trusted; if it’s intentionally based on the client’s local day, this is a limitation of that policy.
Concurrent toggles can produce the wrong final state. The handler reads the habit, changes its completion list, then saves. Two requests for the same habit and date can both read the same initial state and both apply the same toggle, rather than canceling each other out.
The date-format check and the one-day future allowance are otherwise explicit. I reviewed the working-tree controller; there are no uncommitted changes to it.** 
- **What I verified myself: Read the toggle function in habitController.js and checked each point Code0 raised against the code instead of accepting it.
Confirmed which cases already have tests in server/tests/api.test.js: invalid date (400, database not touched), future date (400), unknown habit (404), invalid ID (400 via CastError), and toggling a date on and off.
Considered the read-modify-save pattern: two simultaneous requests for the same habit could overwrite each other. MongoDB's $addToSet / $pull would make the update atomic.I decided not to change it because this is a single-user app, and listed it under Known Limitations. 
Ran npm test after every change I made; all 29 tests still pass.** 
- **Outcome: Code0 found nothing I needed to change. I checked its points against the code and tests and agreed.** 

### Task 3: <Tracing the "check in" flow from UI to database>
- **Asked Code0: Trace what happens from clicking a day cell in HabitRow.jsx to the database update. Name each file and function.** 
- **What it produced: 1.client/src/components/HabitRow.jsx — HabitRow renders one button per day from lastSevenDays() in client/src/lib/dates.js. Clicking a button calls onToggle(habit._id, key), passing the habit ID and that cell’s date key.
2.client/src/App.jsx — App / run passes run(api.toggleHabit) as onToggle. The run wrapper awaits the API call, then refreshes the habit list and weekly chart; if the request fails, it displays the error.
3.client/src/lib/api.js — toggleHabit / request sends a POST to /api/habits/:id/toggle with { date } as JSON. request adds ?today=<local date> to the URL.
4.server/app.js parses JSON with express.json() and mounts the habit routes at /api/habits. server/routes/habitRoutes.js maps POST /:id/toggle to habitController.toggle in server/controllers/habitController.js.
5.habitController.toggle resolves today, validates the requested date, rejects dates beyond its one-day allowance, and loads the record with Habit.findById. It removes the date if already present, or appends it otherwise, then calls await habit.save().
6.server/models/Habit.js defines the Mongoose Habit model and validates that completion entries are valid date keys. Mongoose’s save() persists the changed document to MongoDB; server/server.js connects Mongoose before the server starts listening.
After saving, the controller returns the habit with its computed streak. The client’s run wrapper then refreshes the data and updates the UI from the fresh GET responses.** 
- **What I verified myself: Opened every file Code0 named and confirmed the chain: clicking a cell in HabitRow.jsx calls onToggle, which App.jsx wraps in run(api.toggleHabit); lib/api.js sends POST /api/habits/:id/toggle with the date; habitRoutes.js routes it to toggle in habitController.js; the controller validates the date, then updates the Habit model and saves to MongoDB.
Ran the app, clicked a day cell, and checked in MongoDB Atlas that the date was added to the habit's completions array.
Confirmed the streak and the weekly chart update straight after, because App.jsx calls refresh() after each action.** 
- **Outcome: Code0's trace matched the files, and the database change in Atlas confirmed the flow end to end.** 
