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



### Task 1: <title>
- **Asked Code0:** 
- **What it produced:** 
- **What I verified myself:** 
- **Outcome:** 

### Task 2: <title>
- **Asked Code0:** 
- **What it produced:** 
- **What I verified myself:** 
- **Outcome:** 

### Task 3: <title>
- **Asked Code0:** 
- **What it produced:** 
- **What I verified myself:** 
- **Outcome:** 
