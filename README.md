# Job Application Tracker

Track job applications on a kanban board. Paste a job posting URL and Claude extracts company, title, description, pay range, level, and location into **Supabase Postgres**.

Stack: **Next.js** (Vercel) · **Supabase** · **Anthropic API**

## Setup

### 1. Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **Project Settings → Database**.
3. Copy two connection strings:
   - **Transaction pooler** (URI, port `6543`) → `DATABASE_URL`
   - **Direct connection** (URI, port `5432`) → `DATABASE_URL_DIRECT`

### 2. Run migrations

```bash
cp .env.example .env.local
# Fill in DATABASE_URL_DIRECT and DATABASE_URL

npm install
npm run db:migrate
```

This applies `drizzle/migrations/0000_init.sql` to your Supabase database. Use the **direct** URL only — do not migrate through the pooler.

Alternatively, paste the SQL from `drizzle/migrations/0000_init.sql` into the Supabase SQL Editor.

### 3. Anthropic API key

Add `ANTHROPIC_API_KEY` from [console.anthropic.com](https://console.anthropic.com/) to `.env.local`.

### 4. Local dev

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), paste a job URL, and click **Import job**.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add environment variables (or use the [Supabase Vercel integration](https://supabase.com/docs/guides/integrations/vercel)):
   - `DATABASE_URL` — transaction pooler URI
   - `ANTHROPIC_API_KEY`
   - `ANTHROPIC_MODEL` (optional)
4. Run migrations once locally with `DATABASE_URL_DIRECT` before or after first deploy.
5. Deploy.

**Vercel Hobby** has a 10s serverless timeout. For imports, set `ANTHROPIC_MODEL=claude-haiku-4-5` or upgrade to Pro for 60s (`vercel.json` already requests 60s on the import route).

## Pipeline stages

`saved` → `applied` → `recruiter_screen` → `phone_screen` → `technical` → `onsite` → `offer` · `rejected` · `withdrawn`

Drag cards between columns or change stage in the detail panel.

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/jobs` | List jobs (`?stage=` optional) |
| `POST` | `/api/jobs/import` | Import from `{ "url": "..." }` |
| `GET` | `/api/jobs/[id]` | Get one job |
| `PATCH` | `/api/jobs/[id]` | Update stage, notes, fields |
| `DELETE` | `/api/jobs/[id]` | Delete job |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:migrate` | Apply migrations (uses `DATABASE_URL_DIRECT`) |
| `npm run db:generate` | Generate new Drizzle migrations |

## Cost (single user)

- Vercel Hobby: free
- Supabase free tier: free (500 MB; project pauses after 1 week of inactivity)
- Anthropic: pay-per-use (~$0.01–0.05 per import with Sonnet)
