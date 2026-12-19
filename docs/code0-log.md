# Code0 Usage Log (working notes)

Fill this in WHILE you work. Copy your best 3-5 entries into the README section "AI Development Experience".
Only write what really happened. Be specific: what you typed, what Code0 returned, what you changed.



| # | Date/time | What I asked Code0 | What it produced | What I verified / changed myself | Outcome |
|---|---|---|---|---|---|
| 1 | 2026-12-19 | Explain how this application works end to end, tracing "Mark resolved" on an incident through frontend, route, controller, model, and MongoDB. | Full trace from `IncidentDetail.jsx` (`changeStatus("resolved")`) → `api.js` → `routes/incidents.js` → `validateId.js` → `controllers/incidents.js` → `Incident.js` → MongoDB `incidents` collection. | Checked the named files and functions against the repo and confirmed the request/response flow matched. | Clear end-to-end understanding before editing code. |
| 2 | 2026-12-19 | Add an optional `assignee` field (max 60 chars) to incidents (model, controller whitelist, form, detail page) plus tests for saving, omission, >60-char 400 error, and `?limit=1000` capped at 50. Show plan first. | Created a plan in CodeZero Tasks; after approval and manual `Allow` prompts, updated 6 files (`Incident.js`, `incidents.js`, `IncidentForm.jsx`, `IncidentDetail.jsx`, `incidents.test.js`, `deployments.test.js`). | CodeZero's npm commands were blocked by PowerShell execution policy, so I ran `npm test` (22/22 passed) and `npm run build --prefix frontend` (built in 1.33s) manually in cmd, then committed (`0748d2b`). | Verified and committed (`0748d2b`). |
| 3 | 2026-12-19 | Review `DeploymentForm.jsx` and the deployments controller for empty or invalid date bugs. List issues first without changing code. | Identified 2 bugs: empty `deployedAt` throws `RangeError: Invalid time value` on save, and `null` dates are shown as "now" on edit. After approval, applied the fix. | Reproduced the exact `Invalid time value` error in the browser by clearing `Deployed at` in `+ Log deployment`, verified the fix, and committed (`900a202`). | Bug reproduced, fixed, and committed (`900a202`). |
| 4 | 2026-12-19 | Extract the duplicated debounce `useEffect` in `Deployments.jsx` and `Incidents.jsx` into `src/hooks/useDebounce.js` without changing behavior. | Created `frontend/src/hooks/useDebounce.js` and updated both pages to use it. | Verified the build and committed (`dadb81c`). | Clean refactor committed (`dadb81c`). |

## Ideas for real Code0 tasks in this project
- Explain `src/controllers/incidents.js` (changeStatus) and ask it to find edge cases.
- Add a new feature (e.g. an `assignee` field, a date-range filter, or a CSV export) end to end.
- Debug a failing test or a real bug you hit while running the app.
- Refactor repeated code (the `pick()` helper, the list/pagination logic).
- Generate extra tests for validation and error handling, then check the assertions yourself.
