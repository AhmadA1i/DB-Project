# Hospital Management System — DBMS Lab Project

## Project Overview

This repository contains a simple Hospital Management System (HMS) split into two parts:
- `hms-backend`: REST API server (Node.js/Express) for appointments, patients, billing, and doctors.
- `hms-frontend`: Minimal static front-end (HTML/CSS/JS) that consumes the backend API.

## Repository Structure

- hms-backend/: backend API
- hms-frontend/: frontend static files

## Group Members

- Ahmad Ali
- Muhammad Jawad-ul-Hassan

## Prerequisites

- Node.js (v14+ recommended)
- npm
- For Oracle DB usage: Oracle Instant Client and credentials (the backend uses `oracledb`).
- For the provided DB setup script (optional): PostgreSQL accessible via `DATABASE_URL` (the `setup-db.js` script uses `pg`).

## Backend — hms-backend

1. Install dependencies

```bash
cd hms-backend
npm install
```

2. Configure environment variables

Create a `.env` file in `hms-backend/` with the database connection values. The backend's DB helper reads these variables:

```
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_CONNECTION_STRING=host:port/service_name   # for Oracle (as used in config/db.js)
# or (for setup script) set DATABASE_URL for Postgres:
DATABASE_URL=postgres://user:password@host:port/dbname
```

Notes:
- `config/db.js` currently uses the `oracledb` client at runtime.
- `setup-db.js` uses the `pg` (Postgres) client to run SQL scripts in `db-scripts/` — set `DATABASE_URL` if you want to run that script.

3. Run the server

```bash
# production
npm run start

# development (requires nodemon)
npm run dev
```

The server entrypoint is `server.js` in `hms-backend/`.

## Database setup (optional)

If you want to run the helper that applies schema and PL/SQL scripts, provide `DATABASE_URL` in `hms-backend/.env` and run:

```bash
cd hms-backend
node setup-db.js
```

This reads SQL files from `hms-backend/db-scripts/` (e.g., `schema.sql`, `plsql.sql`). `setup-db.js` uses PostgreSQL (`pg`) by default.

## Frontend — hms-frontend

The frontend is static and can be opened directly in a browser or served via a simple static server.

Quick options:

```bash
# open directly (double-click hms-frontend/index.html in your file explorer)

# or serve with a small static server from the workspace root
cd hms-frontend
npx serve .            # or: npx http-server .
# or: python -m http.server 3000
```

Point the frontend to the backend API (default backend host/port is configured inside `hms-frontend/app.js`).

## Notes & Troubleshooting

- Ensure Oracle Instant Client and environment are set up when using `oracledb` (native build requirements).
- If you prefer PostgreSQL end-to-end, you may need to adapt `config/db.js` to use `pg` instead of `oracledb` and adjust queries accordingly.
- Check console output from `hms-backend/config/db.js` — it attempts a test connection when the server starts and logs helpful messages.

