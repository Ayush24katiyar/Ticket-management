# Support Ticket Management System

Users raise support tickets, agents manage and assign them, every change is recorded in a timeline, and everything is protected by JWT authentication with backend-enforced roles.

## Stack

- **Backend:** Node.js, Express, TypeScript, MongoDB (Mongoose), Zod, bcryptjs, jsonwebtoken
- **Frontend:** React, TypeScript, Vite, React Router, Axios
- **Auth:** one JWT access token with an expiry, sent as `Authorization: Bearer <token>`. Roles: `USER` and `AGENT` only.

## Project layout

```
backend/src/
  config/        environment config, DB connection, seed script
  constants/     enums and transition rules (single source of truth)
  controllers/   HTTP only — read request, call one service, send response
  middlewares/   authenticate, authorize, validate, errorHandler
  models/        Mongoose schemas
  repositories/  the only files that query the database
  routes/        URL mapping + middleware wiring
  services/      business rules and ownership checks
  validators/    Zod schemas
  utils/         custom errors and helpers
frontend/src/
  api/           one Axios client plus per-resource API modules
  auth/          token/session storage in localStorage
  components/    layout, guards, badges, pagination, forms, timeline
  context/       auth context
  pages/         login, register, home, tickets, ticket detail, dashboard
  types/         shared TypeScript types
```

## Setup

Prerequisites: Node.js 20+ and a MongoDB Atlas cluster (or a local MongoDB URI).

### Backend

```bash
cd backend
npm install
cp .env.example .env      # fill in the values (see below)
npm run seed              # creates the two agent accounts
npm run dev               # http://localhost:4000/health
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:4000
npm run dev               # http://localhost:5173
```

## Environment variables

`backend/.env` (never committed — `.env.example` is committed):

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `4000`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | secret used to sign tokens |
| `JWT_EXPIRES_IN` | token lifetime, e.g. `1h` |
| `SEED_AGENT_PASSWORD` | password assigned to the seeded agents |
| `CORS_ORIGIN` | exact frontend origin allowed by CORS; leave empty for local development |

`frontend/.env`: `VITE_API_URL` — the backend base URL.

## Agents

Agents are provisioned via seed script; public registration always creates a USER. In production this would be admin invitations or SSO.

Seeded agent credentials (for local development / this assessment):

| Agent email | Password |
|---|---|
| `agent1@demo.com` | `agent12345` |
| `agent2@demo.com` | `agent12345` |

Both passwords come from `SEED_AGENT_PASSWORD` in `backend/.env` (the value above is the assessment value; change it for any real deployment). Agents log in through the normal `POST /auth/login` endpoint — there is no separate agent login. `npm run seed` is safe to re-run: it skips emails that already exist.

## API endpoints

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | public | Register a USER; ignores any `role` in the body |
| POST | `/auth/login` | public | Returns `{ token, user }` |
| GET | `/health` | public | Health check |
| GET | `/users/agents` | AGENT | Agent list for the assignment dropdown |
| POST | `/tickets` | USER, AGENT | Create a ticket (status forced to OPEN) |
| GET | `/tickets` | USER (own), AGENT (all) | Search, filter, sort, paginate |
| GET | `/tickets/:id` | owner, AGENT | Ticket detail with creator/agent names |
| PATCH | `/tickets/:id` | owner while OPEN, AGENT | Edit title/description/category/priority |
| DELETE | `/tickets/:id` | AGENT | Soft delete |
| PATCH | `/tickets/:id/assign` | AGENT | Assign to an existing AGENT |
| PATCH | `/tickets/:id/status` | AGENT | Next status only, no reopening |
| PATCH | `/tickets/:id/priority` | AGENT | Change priority |
| POST | `/tickets/:id/comments` | owner, AGENT | Add a comment |
| GET | `/tickets/:id/activity` | owner, AGENT | Full timeline, oldest first |
| GET | `/dashboard/stats` | USER (own), AGENT (all) | Aggregate statistics |

Query params on `GET /tickets`: `q`, `status`, `priority`, `category`, `assignedTo`, `page`, `limit` (max 50), `sort`.

All errors use `{ "message": "...", "errors": [{ "field": "...", "message": "..." }] }`.

## Spring Security / Spring Boot equivalence

The Spring Security and Spring Boot layering from the assessment is implemented in Node as JWT middleware plus Controller / Service / Repository layers. `authenticate` and `authorize(...roles)` guard routes, Zod middleware validates every write and query string, controllers only handle HTTP, services hold the business and ownership rules and throw typed errors, repositories are the only files that touch Mongoose, and a central error handler produces the shared JSON response shape.

## Deployment

- **Frontend:** Vercel static build from `frontend/` (`npm run build` → `dist/`). Set `VITE_API_URL` in Vercel to the Render backend URL. `frontend/vercel.json` provides the SPA fallback.
- **Backend:** Render Node service from `backend/` with root directory `backend`, Build Command `npm install && npm run build`, Start Command `npm start` (Render supplies `PORT`). Set `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `SEED_AGENT_PASSWORD`, `NODE_VERSION=22`, and `CORS_ORIGIN` (the exact Vercel origin) in the Render dashboard. Run `npm run seed` manually against Atlas.
- **Database:** MongoDB Atlas. The IP access list must include the machine running the backend; for Render's dynamic egress IPs use `0.0.0.0/0` for this assessment, and prefer Render's static outbound IPs in production.

## Demo flow from an empty database

1. Register a user (send `"role": "AGENT"` too — the response is still `USER`).
2. Log in as that user and create three tickets with different categories/priorities.
3. Try to open another user's ticket by ID — it is refused.
4. Log in as a seeded agent — all tickets are visible; search, filter and change page.
5. Open a ticket, assign an agent, move `OPEN → IN_PROGRESS`, change priority.
6. Add a comment as the agent, then log back in as the user and reply.
7. Open the timeline — created, assigned, status changed, priority changed and both comments appear in order with names.
8. Try `OPEN → CLOSED` directly — it is rejected.
9. Compare the dashboard numbers as USER and as AGENT with the ticket list — they match.
10. Delete a ticket as the agent — it leaves the lists but its activity history remains.
11. Log out — protected pages redirect to login and API calls without a token return 401.
