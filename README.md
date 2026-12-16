# TaskFlow AI

TaskFlow AI is a responsive task management app for planning work, tracking progress, and getting AI help turning an idea into an actionable next step. It uses a React/Vite client, an Express API, MongoDB/Mongoose, and JWT authentication.

## Features

- Register and sign in with hashed passwords and seven-day JWT sessions.
- Create, view, edit, complete, search, filter, sort, and delete personal tasks.
- Dashboard counts, completion rate, a seven-day activity chart, recent tasks, and upcoming deadlines are derived from the signed-in user's database records.
- Highlight overdue tasks and filter by status, priority, or category.
- AI task descriptions, breakdowns, and productivity suggestions, with a local mock service when Gemini is not configured.
- Responsive navigation, empty states, loading feedback, and success/error notifications.
- Profile page with personal task totals.

## Stack and architecture

`client/` is a React single-page app built with Vite, React Router, Axios, Recharts, Lucide, and Tailwind CSS. `server/` is an Express API organized into routes, controllers, middleware, Mongoose models, configuration, and services. Axios adds the stored bearer token to API requests. The API validates inputs and protects private endpoints with JWT middleware. All task queries include the authenticated user's ID.

## Requirements

- Node.js 18 or later and npm.
- A MongoDB instance (local MongoDB or MongoDB Atlas).

## Setup

From this directory:

```sh
cp .env.example .env
npm install
npm --prefix server install
npm --prefix client install
```

On Windows PowerShell, copy the environment file with `Copy-Item .env.example .env`.

Set the values in `.env`, then start both applications:

```sh
npm run dev
```

This runs the API on `http://localhost:5000` and the Vite client on `http://localhost:5173`. Alternatively run `npm run dev:server` and `npm run dev:client` in separate terminals. For production, run `npm --prefix client run build` and start the API with `npm start`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port; defaults to `5000`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Long, random secret used to sign tokens. |
| `CLIENT_URL` | No | Allowed browser origin; defaults to `http://localhost:5173`. |
| `GEMINI_API_KEY` | No | Gemini API key. Keep it on the server and out of source control. |
| `GEMINI_MODEL` | No | Gemini model name; defaults to `gemini-2.0-flash`. |
| `VITE_API_URL` | No | Client API base URL; defaults to `http://localhost:5000/api`. |

## Data model

**User** has a name, normalized unique email, and bcrypt-hashed password. Mongoose timestamps provide `createdAt` and `updatedAt`. **Task** has title, description, category, priority (`Low`, `Medium`, `High`), status (`Todo`, `In Progress`, `Completed`), optional due date, and a required `userId` reference. Task indexes support per-user status and deadline queries. Passwords are excluded from normal user reads.

## API

Private endpoints require `Authorization: Bearer <token>`. JSON error responses use `{ "message": "..." }`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create account (`name`, `email`, `password`, minimum 8 chars). Returns token and user. |
| `POST` | `/api/auth/login` | Sign in (`email`, `password`). Returns token and user. |
| `GET` | `/api/auth/me` | Return the current user. |
| `POST` | `/api/tasks` | Create a task. Accepts task fields; title is required. |
| `GET` | `/api/tasks` | List tasks. Optional query: `search`, `status`, `priority`, `category`, `sort` (`dueDate` or `createdAt`). |
| `GET` | `/api/tasks/stats` | Dashboard totals, activity, recent tasks, and upcoming deadlines. |
| `GET` | `/api/tasks/:id` | Read one owned task. |
| `PUT` | `/api/tasks/:id` | Update owned task fields. |
| `DELETE` | `/api/tasks/:id` | Delete an owned task. |
| `POST` | `/api/ai/generate-description` | Body: `{ "title": "..." }`; return generated text. |
| `POST` | `/api/ai/breakdown` | Body: `{ "title": "..." }`; return actionable steps. |
| `POST` | `/api/ai/suggestions` | Return productivity suggestions. |
| `GET` | `/api/health` | API health check. |

## AI behavior

AI requests stay on the backend. If `GEMINI_API_KEY` is set, the AI service calls Gemini's `generateContent` endpoint and returns its result. Otherwise it returns useful deterministic mock descriptions, steps, and suggestions; the response identifies the source as `mock` or `gemini`. There is no frontend API key. Gemini network/API errors are returned as API errors rather than silently replaced with mock content.

## Verification

Run `npm run build` from this directory to create the production client bundle. `GET /api/health` verifies that the API process is reachable; the server also needs a reachable MongoDB instance to start. Manual checks: register, sign in, create/update/complete/delete a task, exercise search and filters, inspect dashboard figures, and run each AI tool with and without a Gemini key.

## AI tools used

Document any AI tools used during implementation here: **[Candidate to complete]**.

## Independent implementation confirmation

Candidate confirmation: **[Candidate to review and complete before submission]**.

## SyncSaS Technologies

Official GitHub organization: **[GitHub organization URL unavailable; candidate to confirm and insert]**