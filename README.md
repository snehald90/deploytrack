# 🚀 DeployTrack – Deployment & Incident Tracker

A MERN-stack web app that helps small engineering / DevOps teams keep one place for **what was deployed, when, and by whom**, and for **tracking production incidents** through to resolution.

> Built for the Frigga Cloud Labs Software Developer Intern technical assessment.

## Problem Statement

Small teams often track releases in chat messages and incidents in scattered notes. When something breaks, nobody can quickly answer: *What changed recently? Which deploys failed? Which incidents are still open?* DeployTrack answers those questions in one dashboard.

## Features

**Deployments**
- Log deployments: service, version, environment (development / staging / production), status (pending / success / failed / rolled back), who deployed, notes, date & time
- Edit and delete deployments
- Search by service, filter by environment and status, paginated list

**Incidents**
- Report incidents with title, service, severity (low / medium / high / critical) and description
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
│       ├── pages/                # Dashboard, Deployments, Incidents, IncidentDetail
│       └── components/           # Modal, Badge, Pagination, forms
└── docs/code0-log.md             # working notes for Code0 usage
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/deployments?search=&environment=&status=&page=&limit=` | List (filter + paginate) |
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
git clone <your-repo-url>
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
|----------|-------------|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `CLIENT_URL` | Allowed frontend origin for CORS (default http://localhost:5173) |

`frontend/.env`

| Variable | Description |
|----------|-------------|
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
The tests start an in-memory MongoDB (the first run downloads a MongoDB binary, so an internet connection is needed once). They cover create/validate/list/filter/update/delete for deployments, the incident status workflow and timeline, id validation (400/404), regex-safe search, whitelisting of fields, malformed JSON, and the stats endpoint.

## Screenshots

_Add your screenshots to `docs/screenshots/` and link them here._

| Dashboard | Deployments |
|-----------|-------------|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Deployments](docs/screenshots/deployments.png) |

| Incident timeline | Incidents list |
|-------------------|----------------|
| ![Incident](docs/screenshots/incident-detail.png) | ![Incidents](docs/screenshots/incidents.png) |

## AI Development Experience (Code0)

> ✏️ **Replace this whole section with your own honest account** after you have used Code0. Describe what you actually did.

**Overall experience:** _(How did you use Code0 during the project? Where did it save time? Where was it wrong or limited?)_

**Specific tasks where I used Code0:**

1. **Task:** _…_
   - **How Code0 helped:** _…_
   - **What I independently verified:** _…_
   - **Final outcome:** _…_
2. **Task:** _…_ (same four points)
3. **Task:** _…_ (same four points)
4. _(optional)_
5. _(optional)_

## Known Limitations

- No authentication or user roles; anyone who can reach the API can change data.
- Incident timeline entries cannot be edited or deleted individually.
- No real-time updates; pages refresh when you act or reload.
- Dashboard "success rate" counts finished deployments (success / failed / rolled back) from the last 7 days only.
- Tests run only on the API layer; the React UI was tested manually.

## Possible Future Improvements

User login and roles, notifications (email/Slack) for critical incidents, linking incidents to the deployment that caused them, charts, and frontend component tests.
