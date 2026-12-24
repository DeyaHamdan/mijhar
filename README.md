# Mjhar — Jordan's Smart Opportunity Radar for Students

**مجهر** — من الخبر إلى الفرصة

Mjhar is a full-stack web platform that helps students in Jordan discover tech opportunities: competitions, hackathons, internships, scholarships, conferences, AI tools, and learning resources they can actually act on.

## Features

- **Opportunity Discovery** — Browse and filter opportunities by location (Jordan / Online / MENA / Global), category, audience, and Jordan relevance
- **Opportunity Detail Pages** — Full detail view per opportunity with eligibility, deadline, organizer, and why it matters for Jordanian students
- **Save Opportunities** — Bookmark opportunities locally (localStorage)
- **Closing Soon** — Highlights opportunities with approaching deadlines
- **Recommended For You** — Personalized suggestions based on audience and interests
- **Admin Panel** — Add, edit, and manage opportunities without touching code
- **Newsletter Signup** — Subscribe to the Mjhar Jordan Tech Brief
- **Bilingual** — Arabic and English throughout

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite, TailwindCSS v4, shadcn/ui, React Query, Wouter |
| Backend | Express 5 (Node.js 24), TypeScript |
| Database | PostgreSQL + Drizzle ORM |
| Validation | Zod v4 + Drizzle-Zod |
| API codegen | Orval (OpenAPI → React Query hooks) |
| Monorepo | pnpm workspaces |

## Project Structure

```
mjhar/
├── artifacts/
│   ├── api-server/          # Express API (routes, middleware)
│   └── mjhar/               # React + Vite frontend
├── lib/
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-spec/            # OpenAPI spec + Orval config
│   ├── api-zod/             # Generated Zod schemas
│   └── db/                  # Drizzle schema + database connection
└── scripts/                 # Utility scripts
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL database

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd mjhar
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
# Fill in DATABASE_URL and SESSION_SECRET in .env
```

### 4. Push the database schema

```bash
pnpm --filter @workspace/db run push
```

### 5. Start the API server

```bash
pnpm --filter @workspace/api-server run dev
```

### 6. Start the frontend (in a separate terminal)

```bash
pnpm --filter @workspace/mjhar run dev
```

The app will be available at `http://localhost:<PORT>` (check terminal output for the assigned port).

## Development Commands

| Command | Description |
|---------|-------------|
| `pnpm run typecheck` | Full TypeScript check across all packages |
| `pnpm run build` | Build all packages |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API hooks from OpenAPI spec |
| `pnpm --filter @workspace/db run push` | Push schema changes to the database |
| `pnpm --filter @workspace/api-server run dev` | Run API server in dev mode |
| `pnpm --filter @workspace/mjhar run dev` | Run frontend in dev mode |

## Deploying Outside Replit

1. Provision a PostgreSQL database and set `DATABASE_URL` in your environment
2. Set `SESSION_SECRET` to a long random string
3. Set `PORT` and `BASE_PATH` for the API server (default: `PORT=8080`, `BASE_PATH=/api`)
4. Build and start:
   ```bash
   pnpm --filter @workspace/api-server run build
   pnpm --filter @workspace/api-server run start
   pnpm --filter @workspace/mjhar run build
   # Serve dist/public as a static site
   ```
5. Point a reverse proxy (Nginx/Caddy) so `/api/*` routes to the API server and `/*` serves the static frontend

## Environment Variables

See `.env.example` for all required variables.

## License

MIT
