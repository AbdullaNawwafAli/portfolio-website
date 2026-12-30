# Portfolio website

A portfolio site with a public side for visitors and an admin side for managing its content. Built with Next.js, Drizzle, PostgreSQL, TanStack Query and Form, Cloudinary and Auth.js.

See [GLOSSARY.md](GLOSSARY.md) for the terms used in the code.

## Setup

You need [Bun](https://bun.com), Node 22 or later, and Docker.

```bash
cp .env.example .env   # then fill in the values
bun install
bun run docker:up      # starts the app and the database
bun run db:migrate     # in a second terminal, on first run
```

Open <http://localhost:3000>. Sign in at `/admin-login` with the `ADMIN_NAME` and `ADMIN_PASSWORD` from your `.env`.

Bun installs packages and runs scripts; Next.js itself runs on Node.

## Commands

| Command                             | What it does                           |
| ----------------------------------- | -------------------------------------- |
| `bun run docker:up` / `docker:down` | Start or stop the app and database     |
| `bun run check`                     | Lint, typecheck and test               |
| `bun run build`                     | Production build                       |
| `bun run format`                    | Format with Prettier                   |
| `bun run db:generate`               | Create a migration from schema changes |
| `bun run db:migrate`                | Apply migrations                       |
| `bun run db:studio`                 | Browse the database                    |

## Structure

- `src/app`: pages, split into `(public)` and `(secure)`, and API routes
- `src/features`: features, each with its own components, hooks, services, schemas and queries
- `src/ui`: shared components, with shadcn in `src/ui/shadcn`
- `src/server/db`: database schema and migrations
- `docker`: development Dockerfile and Compose file
