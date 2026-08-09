# Zentra CRM — Agency Management System

Centralized CRM for a solo agency founder: leads → pipeline → outreach → follow-ups → clients → projects → payments.

## Stack

- **Frontend:** React 18 + Vite + Tailwind CSS 4 + React Router
- **Backend:** Node.js + Express + Prisma ORM
- **Database:** SQLite for local dev; PostgreSQL for production (swap `provider` in `server/prisma/schema.prisma` and update `DATABASE_URL`)

## Quick start

```bash
# 1. Start the API (port 5000)
cd server
npm install
npx prisma migrate dev   # creates local SQLite db (dev.db)
npm run dev

# 2. Start the web app (port 5173) — new terminal
cd client
npm install
npm run dev
```

Open http://localhost:5173 — first run shows the **setup page** to create your founder/admin account.

## Structure

```
server/
  prisma/schema.prisma   # database schema (all entities)
  src/
    index.js             # Express app
    routes/              # auth, leads, followups, clients, projects, dashboard
client/
  src/
    pages/               # Dashboard, Leads, LeadDetail, FollowUps, Clients, Projects, Settings
    components/          # Layout, shared UI
    api.js               # fetch wrapper + auth token handling
```

## MVP features

- Auth (register first admin, login, change password)
- Dashboard KPIs + recent activity + due follow-ups
- Leads CRUD, search/filter, 9-stage pipeline
- Outreach log (calls, WhatsApp, Instagram, LinkedIn, email, meetings)
- Follow-ups (today / upcoming / overdue, mark done)
- Clients (convert lead → client), projects, payment tracking

## Going to production (PostgreSQL)

1. Install PostgreSQL and create a database.
2. In `server/.env` set `DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME?schema=public"`.
3. In `server/prisma/schema.prisma` change `provider = "sqlite"` to `provider = "postgresql"`.
4. Run `npx prisma migrate dev` (or `db:deploy` on a fresh host), set a strong `JWT_SECRET`, then `npm start`.
5. Build the frontend (`cd client && npm run build`) and serve `client/dist` behind a reverse proxy (or deploy to any static host), proxying `/api` to the API.
