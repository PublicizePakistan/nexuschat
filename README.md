# NexusChat

A full-stack AI chat app with auth, per-user chat history, and 15+ free OpenRouter models.

**Stack:** Next.js 14 · TypeScript · PostgreSQL · Prisma · Tailwind CSS · JWT auth

---

## Quick Start (Local)

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```

Edit `.env` and fill in:

| Variable | Value |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `OPENROUTER_API_KEY` | Get free at [openrouter.ai/keys](https://openrouter.ai/keys) |
| `JWT_SECRET` | Run: `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` (local) |

### 3. Set up the database
```bash
npx prisma migrate dev --name init
```

### 4. Run locally
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Railway (Database) + Vercel (App)

### Step 1 — Create PostgreSQL on Railway

1. Go to [railway.app](https://railway.app) → New Project → **Add PostgreSQL**
2. Click the Postgres service → **Connect** tab
3. Copy the **DATABASE_URL** (it looks like `postgresql://postgres:...@...railway.app:5432/railway`)

### Step 2 — Deploy app on Vercel

1. Push this project to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. In **Environment Variables**, add all 4 variables:

```
DATABASE_URL        = (paste from Railway)
OPENROUTER_API_KEY  = sk-or-v1-...
JWT_SECRET          = (generate with: openssl rand -base64 32)
NEXT_PUBLIC_APP_URL = https://your-app.vercel.app
```

4. Click **Deploy**

Vercel will run `prisma generate && next build` and `prisma migrate deploy` automatically.

### Step 3 — Update APP_URL

After Vercel gives you a URL, update `NEXT_PUBLIC_APP_URL` in Vercel env vars to your real URL.

---

## Alternative: Deploy everything on Railway

1. New Project → **Add PostgreSQL** (note the DATABASE_URL)
2. New Service → **GitHub Repo** → select your repo
3. Add all 4 env variables in the service settings
4. Railway uses `railway.toml` — it will run migrations and start the app

---

## Project Structure

```
nexuschat/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts      # POST /api/auth/login
│   │   │   ├── register/route.ts   # POST /api/auth/register
│   │   │   ├── logout/route.ts     # POST /api/auth/logout
│   │   │   └── me/route.ts         # GET  /api/auth/me
│   │   ├── conversations/
│   │   │   ├── route.ts            # GET/POST /api/conversations
│   │   │   └── [id]/route.ts       # GET/PATCH/DELETE /api/conversations/:id
│   │   └── chat/route.ts           # POST /api/chat (streaming)
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── chat/
│   │   ├── layout.tsx              # Auth guard
│   │   └── page.tsx                # Full chat UI
│   ├── layout.tsx
│   ├── page.tsx                    # Redirects to /chat or /login
│   └── globals.css
├── lib/
│   ├── prisma.ts                   # Prisma singleton
│   ├── auth.ts                     # JWT sign/verify/getSession
│   └── models.ts                   # Free OpenRouter models list
├── prisma/
│   ├── schema.prisma               # DB schema (User, Conversation, Message)
│   └── migrations/
├── .env.example                    # Copy to .env and fill in
├── railway.toml                    # Railway deployment config
└── vercel.json                     # Vercel deployment config
```

---

## Free Models Available

| Provider | Models |
|---|---|
| Meta Llama | Llama 3.3 70B, 3.1 8B, 3.2 3B |
| Google | Gemma 3 27B, 12B, 4B |
| Mistral | Mistral 7B |
| Qwen | Qwen3 14B, 8B, Qwen 2.5 7B |
| DeepSeek | DeepSeek R1, V3 |

All models are free via OpenRouter (`:free` tag). Get your key at [openrouter.ai/keys](https://openrouter.ai/keys).
