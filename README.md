
# 🚀 DeployTrack – Deployment & Incident Tracker

A MERN-stack web app that helps small engineering / DevOps teams keep one place for **what was deployed, when, and by whom**, and for **tracking production incidents** through to resolution.

> Built for the Frigga Cloud Labs Software Developer Intern technical assessment.

## Problem Statement

Small teams often track releases in chat messages and incidents in scattered notes. When something breaks, nobody can quickly answer: *What changed recently? Which deploys failed? Which incidents are still open?* DeployTrack answers those questions in one dashboard.

## Features

**Deployments**
- Log deployments: service, version, environment (development / staging / production), status (pending / success / failed / rolled back), who deployed, notes, date & time
- Edit and delete deployments
- Search by service, filter by environment and status, paginated list (limit capped at 50)
- Friendly validation for empty or invalid `deployedAt` dates

**Incidents**
- Report incidents with title, service, severity (low / medium / high / critical), optional assignee (max 60 characters), and description
- Status workflow: open → investigating → resolved (and reopen)
- Per-incident **timeline**: every status change and note is logged with a time
- Search and filter by status and severity, paginated list

**Dashboard**
- Total deployments, 7-day deployment success rate, failed deployments, open incidents
- Recent deployments and recent incidents

**Quality**
- Server-side validation (Mongoose schemas) with clear error messages
- Central error handling (400 validation / bad id, 404 not found, 500)
- Whitelisted fields on create/update, escaped regex search, security headers (helmet) and CORS
- Reusable `useDebounce` custom hook across list pages
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Technologies Used

| Layer | Technology |
|-------|------------|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express.js, helmet, cors, dotenv |
| Frontend | React 18 (Vite), React Router |
| Testing | Jest, Supertest, mongodb-memory-server |
| AI tool | Code0 (VS Code extension) |

## Application Architecture


```

React (Vite)  ──HTTP/JSON──►  Express API  ──Mongoose──►  MongoDB
pages/components            routes → controllers → models

```


```

deploytrack/
├── backend/
│   ├── server.js                 # connects to MongoDB and starts the server
│   ├── seed.js                   # sample data for demos
│   ├── src/
│   │   ├── app.js                # Express app (exported for tests)
│   │   ├── models/               # Deployment.js, Incident.js (schemas + validation)
│   │   ├── controllers/          # business logic: deployments, incidents, stats
│   │   ├── routes/               # URL → controller mapping
│   │   ├── middleware/           # error handler, ObjectId validation
│   │   └── utils/                # asyncHandler, pagination, escapeRegex
│   └── tests/                    # API tests
├── frontend/
│   └── src/
│       ├── api.js                # fetch wrapper with friendly errors
│       ├── hooks/                # useDebounce.js
│       ├── pages/                # Dashboard, Deployments, Incidents, IncidentDetail
│       └── components/           # Modal, Badge, Pagination, forms
└── docs/code0-log.md             # working notes for Code0 usage

```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/deployments?search=&environment=&status=&page=&limit=` | List (filter + paginate, max limit 50) |
| POST | `/api/deployments` | Create |
| GET / PUT / DELETE | `/api/deployments/:id` | Read / update / delete |
| GET | `/api/incidents?search=&status=&severity=&page=&limit=` | List |
| POST | `/api/incidents` | Create (adds first timeline entry) |
| GET / PUT / DELETE | `/api/incidents/:id` | Read / update / delete |
| PATCH | `/api/incidents/:id/status` | Change status `{ status, message? }` |
| POST | `/api/incidents/:id/updates` | Add timeline note `{ message }` |
| GET | `/api/stats` | Dashboard numbers |
| GET | `/api/health` | Health check |

Errors are returned as JSON, e.g. `{ "message": "Validation failed", "details": ["Service is required"] }`.

## Setup & Installation

**Prerequisites:** Node.js 18+, npm, and MongoDB (local install **or** a free MongoDB Atlas connection string).

```bash
git clone [https://github.com/snehald90/deploytrack.git](https://github.com/snehald90/deploytrack.git)
cd deploytrack

```

**Backend**

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env if your MongoDB is not at mongodb://127.0.0.1:27017

```

**Frontend**

```bash
cd frontend
npm install
cp .env.example .env        # optional

```

### Environment variables

`backend/.env`

| Variable | Description |
| --- | --- |
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `CLIENT_URL` | Allowed frontend origin for CORS (default http://localhost:5173) |

`frontend/.env`

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend URL (default http://localhost:5000/api) |

## Running the Application

Use two terminals.

```bash
# Terminal 1 – backend
cd backend
npm run seed      # optional: load sample data
npm run dev       # http://localhost:5000

```

```bash
# Terminal 2 – frontend
cd frontend
npm run dev       # http://localhost:5173

```

## Running the Tests

```bash
cd backend
npm test

```

The tests start an in-memory MongoDB (the first run downloads a MongoDB binary, so an internet connection is needed once). They cover create/validate/list/filter/update/delete for deployments (including the pagination cap at 50), the incident `assignee` field and validation, the status workflow and timeline, id validation (400/404), regex-safe search, whitelisting of fields, malformed JSON, and the stats endpoint.

Latest test run: **3 test suites passed, 22/22 tests passed**.

## Screenshots

| Dashboard | Deployments |
| --- | --- |
|  |  |

| Incident timeline | Incidents list |
| --- | --- |
|  |  |

## AI Development Experience (Code0)

| # | Date/time | What I asked Code0 | What it produced | What I verified / changed myself | Outcome |
| --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-19 | Explain how this application works end to end, tracing "Mark resolved" on an incident through frontend, route, controller, model, and MongoDB. | Full trace from `IncidentDetail.jsx` (`changeStatus("resolved")`) → `api.js` → `routes/incidents.js` → `validateId.js` → `controllers/incidents.js` → `Incident.js` → MongoDB `incidents` collection. | Checked the named files and functions against the repo and confirmed the request/response flow matched. | Clear end-to-end understanding before editing code. |
| 2 | 2026-12-19 | Add an optional `assignee` field (max 60 chars) to incidents (model, controller whitelist, form, detail page) plus tests for saving, omission, >60-char 400 error, and `?limit=1000` capped at 50. Show plan first. | Created a plan in CodeZero Tasks; after approval and manual `Allow` prompts, updated 6 files (`Incident.js`, `incidents.js`, `IncidentForm.jsx`, `IncidentDetail.jsx`, `incidents.test.js`, `deployments.test.js`). | CodeZero's npm commands were blocked by PowerShell execution policy, so I ran `npm test` (22/22 passed) and `npm run build --prefix frontend` (built in 1.33s) manually in cmd, then committed (`0748d2b`). | Verified and committed (`0748d2b`). |
| 3 | 2026-12-19 | Review `DeploymentForm.jsx` and the deployments controller for empty or invalid date bugs. List issues first without changing code. | Identified 2 bugs: empty `deployedAt` throws `RangeError: Invalid time value` on save, and `null` dates are shown as "now" on edit. After approval, applied the fix. | Reproduced the exact `Invalid time value` error in the browser by clearing `Deployed at` in `+ Log deployment`, verified the fix, and committed (`900a202`). | Bug reproduced, fixed, and committed (`900a202`). |
| 4 | 2026-12-19 | Extract the duplicated debounce `useEffect` in `Deployments.jsx` and `Incidents.jsx` into `src/hooks/useDebounce.js` without changing behavior. | Created `frontend/src/hooks/useDebounce.js` and updated both pages to use it. | Verified the build and committed (`dadb81c`). | Clean refactor committed (`dadb81c`). |

**Overall experience:** I used Code0 inside VS Code to understand the codebase, plan and implement a new feature with tests, identify and fix date-handling bugs, and refactor duplicated hook logic. It saved time by drafting multi-file edits and tests directly from a plan, while keeping me in control via approval prompts. One limitation I hit was that Code0's automated `npm` verification commands were blocked by Windows PowerShell's execution policy, so I ran all tests and builds manually in Command Prompt (`cmd`).

**Specific tasks where I used Code0:**

1. **Task:** Trace the "Mark resolved" incident flow end to end.
* **How Code0 helped:** Mapped the full request path from `IncidentDetail.jsx` → `api.js` → `routes/incidents.js` → `validateId.js` → `controllers/incidents.js` → `Incident.js` → MongoDB.
* **What I independently verified:** Checked the referenced files and functions directly in the repo to confirm the flow matched.
* **Final outcome:** Built a clear mental model of the app before making any code edits.


2. **Task:** Add an optional `assignee` field (max 60 characters) to incidents and add backend validation tests (including the `?limit=1000` cap at 50).
* **How Code0 helped:** Generated an implementation plan in CodeZero Tasks and, after approval, updated `Incident.js`, `incidents.js`, `IncidentForm.jsx`, `IncidentDetail.jsx`, `incidents.test.js`, and `deployments.test.js`.
* **What I independently verified:** Ran `npm test` (3 suites, 22/22 tests passed) and `npm run build --prefix frontend` (built in 1.33s) manually in `cmd`.
* **Final outcome:** Committed as `0748d2b`.


3. **Task:** Review `DeploymentForm.jsx` and the deployments controller for empty or invalid date handling bugs.
* **How Code0 helped:** Flagged two issues without editing code first: empty `deployedAt` throws `RangeError: Invalid time value` on save, and `null` dates are misleadingly shown as the current time on edit. After approval, applied the fix.
* **What I independently verified:** Reproduced the `Invalid time value` error in the browser by clearing `Deployed at` in `+ Log deployment`, then verified the fix worked.
* **Final outcome:** Committed as `900a202`.


4. **Task:** Refactor the duplicated debounce `useEffect` in `Deployments.jsx` and `Incidents.jsx` into a reusable custom hook.
* **How Code0 helped:** Created `frontend/src/hooks/useDebounce.js` and updated both pages to use it without changing behavior.
* **What I independently verified:** Verified the frontend build and committed the change.
* **Final outcome:** Committed as `dadb81c`.



## Known Limitations

* No authentication or user roles; anyone who can reach the API can change data.
* Incident timeline entries cannot be edited or deleted individually.
* No real-time updates; pages refresh when you act or reload.
* Dashboard "success rate" counts finished deployments (success / failed / rolled back) from the last 7 days only.
* Tests run only on the API layer; the React UI was tested manually.

## Possible Future Improvements

User login and roles, notifications (email/Slack) for critical incidents, linking incidents to the deployment that caused them, charts, and frontend component tests.
