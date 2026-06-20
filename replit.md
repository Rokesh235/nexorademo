# Nexora

A modern social media platform for sharing global innovations — AI, tech, science, green energy, and space exploration.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- **Frontend:** `artifacts/pulse/` — React + Vite + Tailwind CSS
- **Backend:** `artifacts/api-server/` — Express 5 + esbuild
- **Database:** `lib/db/` — PostgreSQL + Drizzle ORM + drizzle-zod
- **API Contract:** `lib/api-spec/openapi.yaml` — OpenAPI 3.1, Orval codegen
- **Theme:** `artifacts/pulse/src/index.css` — Tailwind CSS 4 theme tokens
- **Auth hook:** `artifacts/pulse/src/hooks/use-auth.tsx` — wraps useGetSession
- **Dark mode:** `artifacts/pulse/src/hooks/use-dark-mode.tsx`

## Architecture decisions

- **Contract-first API:** OpenAPI spec defines all endpoints; Orval generates React Query hooks + Zod schemas. Server validates inputs with Zod, frontend uses generated hooks.
- **In-memory sessions:** Signed cookies (`sid`) with a 7-day expiry. No JWT or OAuth. Simple and sufficient for this app.
- **Monorepo with pnpm:** Shared packages (`lib/db`, `lib/api-client-react`, `lib/api-spec`) avoid code duplication between frontend and backend.
- **Composite keys:** `likes` and `follows` tables use composite primary keys (user_id, post_id) and (follower_id, following_id) for data integrity.
- **Dark mode via CSS class:** `dark` class on `document.documentElement` toggles CSS variables. Preference persists in `localStorage`.

## Product

Nexora is a social media platform where users share and discover innovations around the world. Features include:

- **User profiles** with avatars, bios, and follow/unfollow
- **Posts** with text, images, likes, comments, and share
- **Three feeds** — global (all posts), trending (most liked), and personal (followed users)
- **Search** across posts and users with keyword highlighting
- **Dark mode** with a persistent toggle
- **Settings** for editing profile, avatar, bio, and theme
- **No passwords** — username-only sign-in for simplicity

## User preferences

- Brand name: "Nexora" (not Pulse)
- Primary color: `#E11D48` crimson red
- Secondary: slate neutrals (`#F8FAFC` background, `#0F172A` text)
- Font: Inter
- No password auth — username-only
- User wants local setup guide + GitHub support
- See `LOCAL_SETUP.md` for full local development instructions

## Gotchas

- `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change
- `pnpm --filter @workspace/db run push` after any schema change
- `pnpm run typecheck:libs` before typechecking leaf packages if lib changes are made
- The `PORT` env var is required for both frontend (Vite) and backend (Express)
- `BASE_PATH` env var is required for the frontend (use `/` for local dev)
- `SESSION_SECRET` env var is required for the backend (or it falls back to "pulse-secret")
- `.env` files are NOT committed to git — use `.env.example` as templates
- See `LOCAL_SETUP.md` for all env var locations and local setup steps

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
