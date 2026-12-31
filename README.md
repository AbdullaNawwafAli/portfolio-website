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

- `src/app`: pages, in `(site)`, and API routes
- `src/features`: one folder per feature: `auth`, `hero`, `background` (work, education and skills), `projects` and `shell`
- `src/ui`: shared components, with shadcn in `src/ui/shadcn` and form fields in `src/ui/form/fields`
- `src/lib`, `src/utils`, `src/schemas`: other shared code
- `src/server`: code that never reaches the browser: helpers for API routes, Cloudinary, and the database schema and migrations in `src/server/db`
- `docker`: development Dockerfile and Compose file

A feature keeps its components in a `components` folder, grouped by what they are for, such as `view`, `list`, `form` and `edit`. Its CSS, and hooks and helpers that only serve those components, sit beside them. Everything else stays outside it. The larger features have a `data` folder:

- `api.ts`: calls to the API and their TanStack Query options
- `db.ts`: database queries, for the server only
- `schemas.ts`: Zod schemas for the forms and the API, and the types of the data. Import the types with `import type`, so that Visitors don't download Zod.
- `constants.ts`: values that are also needed without the schemas

Features don't contain other features.

Aim for 3 to 5 files in a folder. When it grows past that, group related files in a subfolder, or merge small ones that belong together. `src/ui/shadcn` and the migrations are exceptions, because tools manage them.

Tests are in `tests`, in a folder for each feature and `shared` for the rest.

## Visitors and the Admin

Both use the same pages. A page asks `isAdmin()` from `src/features/auth/isAdmin.ts` and passes the answer down as the `isAdmin` prop, which adds the controls.

- The prop only decides what is shown. Every change goes through `adminRoute` or `crudRoutes`, which check the session again.
- Pages that are only for the Admin call `requireAdminPage()`, and are also listed in `src/proxy.ts`.
- Editors and forms are loaded with `next/dynamic`, so that Visitors don't download them.
