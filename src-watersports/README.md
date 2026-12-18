# SRC Watersports Website & Admin Dashboard

Mobile-first Next.js (App Router) + TypeScript + Prisma website for **SRC Watersports** (Goa & Malvan), with an itemised trip planner, WhatsApp Click-to-Chat enquiry handoff, and a private `/admin` dashboard.

## Enquiry automation design

[How the agents handle a trip](docs/enquiry-agents.md) covers the guest journey, the private operations queue, recovery, evaluation and an optional future reservation service. The [offline rehearsal](docs/rehearse-enquiry.mjs) uses synthetic data. Neither changes the running site.

## Local Development

```bash
cd src-watersports
npm install
npx prisma db push
node prisma/seed.ts
npm run dev
```

Open `http://localhost:3000` for the public site and `http://localhost:3000/admin` for the owner dashboard (credentials configured in `.env`).

## Deploying to Vercel

1. **Push this project to GitHub** (`src-watersports/` must be committed and pushed to `origin/main`).
2. **Set Vercel Root Directory**: In Vercel Project Settings → **Build and Deployment** → **Root Directory**, set it to `src-watersports`.
3. **Configure PostgreSQL for Production**:
   - Vercel serverless functions do not persist a local SQLite file (`file:./dev.db`).
   - Provision a hosted PostgreSQL database (e.g., Neon, Supabase, or Vercel Postgres), update `provider = "postgresql"` in `prisma/schema.prisma`, and push schema + seed:
     ```bash
     npx prisma db push
     node prisma/seed.ts
     ```
4. **Set Environment Variables in Vercel**:
   - `DATABASE_URL` (PostgreSQL connection string)
   - `AUTH_SECRET` (random 32+ character string)
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://src-watersports.vercel.app`)
5. **Redeploy** from Vercel.
