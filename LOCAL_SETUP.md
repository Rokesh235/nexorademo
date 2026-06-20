# Local Setup Guide for Nexora

This guide walks you through running the Nexora social media app locally on your machine (or in any IDE like VS Code, Cursor, etc.) and pushing it to GitHub.

---

## 1. Prerequisites

| Tool | Minimum Version | Purpose |
|------|----------------|---------|
| **Node.js** | 24.x | Runtime (pnpm requires Node 18+) |
| **pnpm** | 9.x | Package manager (monorepo workspaces) |
| **PostgreSQL** | 15.x | Database |
| **Git** | 2.x | Version control |

### Install pnpm
```bash
npm install -g pnpm
```

---

## 2. Clone / Download the Code

### Option A: Push to GitHub from Replit

In your Replit shell, run:
```bash
git init
git add .
git commit -m "Initial Nexora commit"
# Create a repo on GitHub (empty, no README)
# Then add the remote:
git remote add origin https://github.com/YOUR_USERNAME/nexora.git
git branch -M main
git push -u origin main
```

### Option B: Clone to your local machine
```bash
git clone https://github.com/YOUR_USERNAME/nexora.git
cd nexora
```

---

## 3. Install Dependencies

```bash
pnpm install
```

This installs all packages across the monorepo (root + `artifacts/*` + `lib/*`).

---

## 4. Environment Variables

Copy `.env.example` files to `.env` in each location:

### 4a. API Server (`artifacts/api-server/.env`)
```bash
cd artifacts/api-server
cp .env.example .env
```

**Contents of `.env`:**
```
DATABASE_URL=postgresql://nexora_user:nexora_pass@localhost:5432/nexora_db
SESSION_SECRET=your-super-secret-random-string-change-this
PORT=5000
```

- `DATABASE_URL` — your PostgreSQL connection string
- `SESSION_SECRET` — any long random string for signing cookies
- `PORT` — the API server port (default 5000)

### 4b. Frontend Pulse (`artifacts/pulse/.env`)
```bash
cd artifacts/pulse
cp .env.example .env
```

**Contents of `.env`:**
```
PORT=5173
BASE_PATH=/
VITE_API_URL=http://localhost:5000
```

- `PORT` — Vite dev server port (default 5173)
- `BASE_PATH` — must be `/` for local dev
- `VITE_API_URL` — backend URL so the API client knows where to send requests
  - Vite's proxy automatically forwards `/api` to this URL during development
  - When you build the app (production), the API client uses this URL directly

### 4c. DB Library (`lib/db/.env`)
```bash
cd lib/db
cp .env.example .env
```

**Contents of `.env`:**
```
DATABASE_URL=postgresql://nexora_user:nexora_pass@localhost:5432/nexora_db
```

---

## 5. Create the PostgreSQL Database

### Option A: Using a local PostgreSQL installation

```bash
# Create the database
createdb nexora_db
# Or using psql:
psql -c "CREATE DATABASE nexora_db;"
```

### Option B: Using Docker (easiest)
```bash
docker run -d \
  --name nexora-postgres \
  -e POSTGRES_USER=nexora_user \
  -e POSTGRES_PASSWORD=nexora_pass \
  -e POSTGRES_DB=nexora_db \
  -p 5432:5432 \
  postgres:15
```

If using Docker, your `DATABASE_URL` is:
```
postgresql://nexora_user:nexora_pass@localhost:5432/nexora_db
```

### Option C: Using a cloud provider (Neon, Supabase, Render, etc.)
Just paste the connection string they give you into your `.env` files.

---

## 6. Push the Database Schema

```bash
# From the project root
cd lib/db
pnpm run push
```

This creates all tables (users, posts, comments, likes, follows) in your database.

---

## 7. Run the API Server

```bash
# From the project root
pnpm --filter @workspace/api-server run dev
```

The API server will start on **http://localhost:5000**

- Health check: `http://localhost:5000/api/healthz`
- API endpoints: `http://localhost:5000/api/...`

---

## 8. Run the Frontend (in a new terminal)

```bash
# From the project root
pnpm --filter @workspace/pulse run dev
```

The frontend will start on **http://localhost:5173**

Open that URL in your browser to use the app.

---

## 9. Full Project Map

```
nexora/
├── pnpm-workspace.yaml          # Workspace config
├── package.json                  # Root tasks (typecheck, build)
├── tsconfig.base.json            # Shared TS config
├──
├── artifacts/
│   ├── api-server/               # Express 5 backend
│   │   ├── src/
│   │   │   ├── app.ts          # Express app setup
│   │   │   ├── index.ts        # Server entry
│   │   │   ├── routes/         # API routes
│   │   │   │   ├── users.ts    # Users, follows, stats
│   │   │   │   ├── posts.ts    # Posts, likes, trending
│   │   │   │   ├── comments.ts # Comments
│   │   │   │   ├── feed.ts     # Personalized feed
│   │   │   │   ├── session.ts  # Login/logout
│   │   │   │   ├── health.ts   # Health check
│   │   │   ├── lib/
│   │   │   │   ├── logger.ts   # Pino logger
│   │   │   │   ├── custom-fetch.ts # API client fetch
│   │   │   ├── middlewares/
│   │   │   │   ├── request-id.ts
│   │   ├── .env            # API server env (you create)
│   │   ├── build.mjs       # esbuild script
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── pulse/                    # React + Vite frontend
│       ├── src/
│       │   ├── App.tsx         # Router
│       │   ├── index.css       # Theme tokens
│       │   ├── components/
│       │   │   ├── Layout.tsx  # Sidebar, nav, search
│       │   │   ├── PostCard.tsx # Post card with like/share
│       │   │   ├── PostComposer.tsx # Create post
│       │   │   ├── Avatar.tsx  # Profile avatar
│       │   ├── pages/
│       │   │   ├── Login.tsx   # Auth page
│       │   │   ├── Feed.tsx    # Global feed
│       │   │   ├── Trending.tsx # Trending feed
│       │   │   ├── MyFeed.tsx  # Personal feed
│       │   │   ├── PostDetail.tsx # Post + comments
│       │   │   ├── Profile.tsx # User profile
│       │   │   ├── Discover.tsx # User discovery
│       │   │   ├── Settings.tsx # Profile settings
│       │   │   ├── Search.tsx  # Search results
│       │   ├── hooks/
│       │   │   ├── use-auth.tsx # Auth context
│       │   │   ├── use-dark-mode.tsx # Theme toggle
│       │   ├── components/ui/ # shadcn/ui components
│       ├── .env            # Frontend env (you create)
│       ├── vite.config.ts # Vite config
│       ├── package.json
│       └── tsconfig.json
│
├── lib/
│   ├── api-spec/
│   │   ├── openapi.yaml     # OpenAPI contract
│   │   └── package.json     # Orval codegen
│   ├── db/
│   │   ├── src/
│   │   │   ├── index.ts         # DB connection (Pool)
│   │   │   ├── schema/
│   │   │   │   ├── users.ts       # users table
│   │   │   │   ├── posts.ts       # posts table
│   │   │   │   ├── comments.ts    # comments table
│   │   │   │   ├── likes.ts       # likes table
│   │   │   │   ├── follows.ts     # follows table
│   │   │   │   └── index.ts
│   │   ├── .env            # DB env (you create)
│   │   ├── drizzle.config.ts # Drizzle schema config
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── api-client-react/
│       └── src/
│           └── generated/
│               └── api.ts         # Auto-generated hooks
│
└── scripts/
    └── ...
```

---

## 10. Common Commands

| Task | Command |
|------|---------|
| Install deps | `pnpm install` |
| Run API server | `pnpm --filter @workspace/api-server run dev` |
| Run frontend | `pnpm --filter @workspace/pulse run dev` |
| Push DB schema | `cd lib/db && pnpm run push` |
| Typecheck all | `pnpm run typecheck` |
| Build all | `pnpm run build` |
| Regenerate API hooks | `pnpm --filter @workspace/api-spec run codegen` |
| Seed demo data | `node scripts/seed.mjs` (or run SQL directly) |

---

## 11. Troubleshooting

### "DATABASE_URL must be set"
You forgot to create `.env` files. See step 4 above.

### "PORT environment variable is required"
You forgot to create `artifacts/pulse/.env` or `artifacts/api-server/.env`. The `PORT` variable must be set.

### API and frontend can't connect to each other
- Make sure the API server is running on port 5000
- The frontend uses a Vite proxy to forward `/api` requests to the backend during development
- Check that `VITE_API_URL` is set correctly in `artifacts/pulse/.env` (default: `http://localhost:5000`)
- If you change the backend port, update `VITE_API_URL` to match

### Build fails on first run
Run `pnpm --filter @workspace/api-spec run codegen` first to generate the API client hooks.

---

## 12. Database Schema

Tables created by `drizzle-kit push`:

| Table | Columns |
|-------|---------|
| `users` | id, username, display_name, bio, avatar_url, created_at |
| `posts` | id, content, image_url, author_id, created_at |
| `comments` | id, content, post_id, author_id, created_at |
| `likes` | user_id, post_id (composite PK) |
| `follows` | follower_id, following_id (composite PK) |

---

## 13. API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/healthz` | GET | Health check |
| `/api/session` | GET / POST | Get current user / Log in |
| `/api/users` | GET / POST | List users / Create user |
| `/api/users/:id` | GET / PATCH | Get / Update user profile |
| `/api/users/:id/stats` | GET | Follower/following/post counts |
| `/api/users/:id/posts` | GET | User's posts |
| `/api/users/:id/followers` | GET | User's followers |
| `/api/users/:id/following` | GET | Who user follows |
| `/api/users/:id/follow` | POST | Toggle follow |
| `/api/posts` | GET / POST | List all / Create post |
| `/api/posts/:id` | GET / DELETE | Get / Delete post |
| `/api/posts/:id/like` | POST | Toggle like |
| `/api/posts/:id/comments` | GET / POST | Get / Add comments |
| `/api/posts/trending` | GET | Most liked posts |
| `/api/feed/:userId` | GET | Personalized feed |

---

## 14. Git + GitHub Workflow

```bash
# After making changes locally
git add .
git commit -m "Your changes"
git push origin main

# Pull latest changes
git pull origin main

# Install any new deps after pulling
pnpm install
```

For collaboration, use feature branches:
```bash
git checkout -b feature/new-feature
# ... make changes
git push -u origin feature/new-feature
# Then open a Pull Request on GitHub
```

---

## 15. Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite 7, Tailwind CSS 4, shadcn/ui, wouter (routing) |
| **Backend** | Express 5, TypeScript 5.9, pino (logging) |
| **Database** | PostgreSQL 15, Drizzle ORM, drizzle-zod |
| **API** | OpenAPI 3.1, Orval codegen, Zod v4 |
| **Build** | esbuild (server), Vite (client), pnpm workspaces |
| **Auth** | Signed cookies, in-memory sessions |

---

Happy building! 

If you run into any issues:
1. Check the `.env` files are in the right places
2. Make sure PostgreSQL is running (`docker ps` if using Docker)
3. Check `pnpm run typecheck` for any TypeScript errors
