# marcus-store

npm workspaces monorepo for the Marcus Store e-commerce project.

- `apps/web` — Next.js frontend (port 3000)
- `apps/api` — NestJS backend (port 4000)

## Setup

Requires Node.js 20.9 or later.

```bash
npm install
cp apps/web/.env.local.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
```

`apps/api/.env` is already set to the local Docker Postgres credentials. The API connects with TypeORM on startup, so PostgreSQL must be running before you start the API.

## Database

Start Postgres with Docker Compose:

```bash
docker compose up -d
```

Stop it:

```bash
docker compose down
```

The database is available at `127.0.0.1:5432` (`postgres` / `randompassword`, database `mydb`). Data is stored in the `postgres_data` volume. Postgres is bound to localhost only. Use `127.0.0.1` in `DATABASE_URL` (not `localhost`) so Node does not connect over IPv6.

`DATABASE_URL`, `FRONTEND_URL`, and `JWT_SECRET` are required to start the API. `/health` checks the database connection and returns 503 if it is down. Login sets an httpOnly cookie; keep `FRONTEND_URL` aligned with the origin you use in the browser.

## Migrations

TypeORM schema changes go through migrations (`synchronize` is off). After adding or changing entities:

```bash
npm run migration:generate -- src/migrations/AddUsers
npm run migration:run
```

Create an empty migration:

```bash
npm run migration:create -- src/migrations/AddUsers
```

Revert the last migration:

```bash
npm run migration:revert
```

These commands run in `apps/api`. Generate/create paths are relative to that package.

## Seed

After migrations have been applied:

```bash
npm run seed
```

This creates two accounts if they do not already exist, and sets the intended role if the email is already taken (safe to re-run):

| Email | Password | Role |
| --- | --- | --- |
| `user@example.com` | `password1` | user |
| `admin@example.com` | `password1` | admin |

## Development

```bash
npm run dev
```

This starts both apps:

- Web: http://localhost:3000
- API health: http://localhost:4000/health

Run apps separately:

```bash
npm run dev:web
npm run dev:api
```

## Tests

```bash
npm test
```
