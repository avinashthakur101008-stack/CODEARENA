# CodeArena

CodeArena is a Next.js coding-practice platform with a SQLite-backed API for authentication, problems, submissions, dashboards, leaderboard data, and admin metrics.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

SQLite data is stored in `.data/codearena.sqlite`. The directory is ignored by Git.

## Demo accounts

- Student: `alex@codearena.dev` / `password123`
- Admin: `admin@codearena.dev` / `admin123`

The demo accounts are created automatically on first API use.

## API

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/problems`
- `POST /api/problems` - admin
- `GET /api/problems/[id]`
- `PATCH /api/problems/[id]` - admin
- `DELETE /api/problems/[id]` - admin
- `GET /api/submissions`
- `POST /api/submissions`
- `GET /api/dashboard`
- `GET /api/leaderboard?period=week|month|all`
- `GET /api/admin/stats` - admin

Sessions use an HTTP-only `codearena_session` cookie valid for seven days. Passwords are hashed with Node.js `scrypt`.

Submissions currently execute bounded JavaScript in a `vm` context. It supports JavaScript function submissions and two-sum-style named functions. It is suitable for local development, not untrusted public internet execution; production should replace it with isolated containers or an external judge.
