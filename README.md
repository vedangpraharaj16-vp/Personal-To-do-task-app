# Personal-To-do-task-app

A private, multi-user task management app built with React, Vite, Express, MongoDB, and Mongoose. Each account can access only its own tasks. There are no administrator, sharing, or assignment features.

## Features

- Account registration, login, persistent HTTP-only cookie sessions, logout, and profile/password management.
- Create, edit, complete/reopen, and delete tasks with title, description, priority, and due date/time.
- Dashboard totals and All, My Day, Pending, Completed, Overdue, and Upcoming views.
- Search, priority/status filters, sorting, and paginated results.
- Responsive interface, loading/empty states, and accessible action labels.
- API ownership enforcement on every task query and mutation.

## Stack and layout

React 18, Vite, React Router, Axios, Tailwind CSS, Lucide; Node.js, Express, JWT, bcrypt, Helmet, express-rate-limit, express-validator, Mongoose.

```text
package.json
package-lock.json
backend/
  app.js, server.js
  config/       MongoDB connection
  middleware/   Authentication, CSRF guard, errors
  models/       User and Task schemas
  routes/       Auth, tasks, profile REST APIs
  tests/        API ownership/security integration tests
frontend/src/{components,context,pages,services}
screenshots/   Reserved for genuine application captures
```

## Setup

Requirements: Node.js 20+, npm, and MongoDB (Atlas or local).

1. `npm install`
2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, a random `JWT_SECRET` (32+ characters), and `CLIENT_ORIGIN`.
3. `npm run dev` starts API on port 5000 and Vite on port 5173.
4. Open http://localhost:5173 and register an account.

For production, set `NODE_ENV=production`, deploy the frontend and API to HTTPS origins, configure `CLIENT_ORIGIN` to the exact frontend origin, and use a MongoDB Atlas database user with least privilege. Cross-site cookie deployments require `SameSite=None; Secure`; configure `COOKIE_SAME_SITE=none`. Do not commit `.env` files.

## Environment

See `backend/.env.example` and `frontend/.env.example`. `VITE_API_URL` may point to a deployed API URL; local development proxies `/api` to port 5000.

## API

All task/profile endpoints require the `task_session` HTTP-only cookie. JSON errors have `{ "message": "..." }`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Create account / establish session |
| POST | `/api/auth/logout` | Clear session |
| GET | `/api/auth/me` | Current account |
| GET, POST | `/api/tasks` | List owned tasks / create |
| GET, PUT, DELETE | `/api/tasks/:id` | Read, update, delete owned task |
| PATCH | `/api/tasks/:id/complete`, `/reopen` | Change completion state |
| GET, PUT | `/api/profile` | Read/update name |
| PATCH | `/api/profile/change-password` | Verify current password and change password |
| GET | `/api/health` | API health |

Task list accepts `q`, `priority`, `status`, `view`, `sort`, `page`, and `limit`. The My Day view also receives the browser's local day boundaries so timezone and daylight-saving differences are respected. Every database task operation scopes by verified `req.user.id`; client-supplied owner IDs are rejected/ignored. Unauthorized task IDs return 404 to avoid revealing another user's data.

## Privacy and security

Passwords are bcrypt-hashed. JWTs are stored only in HTTP-only cookies; secure and SameSite settings are environment-aware. Same-origin and configured CORS checks plus a CSRF header guard protect state-changing requests. Helmet, rate limiting, express-validator, strict allowlists, and a production-safe error handler are enabled. Task queries include owner scope, and responses omit credential fields.

## Testing

Run `npm test`. Backend integration tests use an in-memory MongoDB and cover registration, task ownership, cross-user read/update/delete/complete isolation, unauthenticated access, and password hashing. The frontend component test covers task detail rendering and task actions.

Latest local verification: `npm run build` succeeded; `npm test` passed (3 backend integration tests and 1 frontend component test); `npm audit` reported 0 vulnerabilities. These results were executed on 2026-12-18. The application has not been deployed, and screenshots have not been captured in this environment.

## Deployment

Build the frontend with `npm run build`; serve `frontend/dist` from Vercel or another static host. Run `npm start --workspace=backend` on Render or another Node host. Set production secrets and the exact frontend origin in backend environment variables. Configure Atlas network access narrowly. Verify health endpoint and browser cookie behavior after deployment. No deployment or screenshots are claimed by this repository yet.

## Future work

Email verification and password reset, optional calendar integrations, and richer task recurrence.
