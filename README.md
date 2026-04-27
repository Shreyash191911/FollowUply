# FollowUply (MVP)

FollowUply is an AI-powered email follow-up assistant for freelancers and small agencies.

This repository currently includes:
- Next.js (App Router) + Tailwind CSS + TypeScript
- Prisma schema for users, auth sessions/accounts, and email threads
- Dependency setup for NextAuth, Gmail API, OpenAI, and DodoPayments integration flow
- Environment variable template for local development
- **Step 2 auth foundation:** Google login via NextAuth + Prisma user/session persistence + protected app area
- **Step 3 database layer:** thread validators, follow-up detection services, and Prisma seed flow

## Tech Stack

- Frontend: Next.js (App Router) + Tailwind CSS
- Backend: Next.js API routes (Node.js runtime)
- Database: PostgreSQL via Prisma ORM
- Auth: NextAuth (Google planned in Step 2)
- Email integration: Gmail API
- AI: OpenAI API
- Payments: DodoPayments

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL (local or hosted)

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create your local env file:

```bash
cp .env.example .env
```

3. Update `.env` with your values, at minimum:
- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

4. Generate Prisma client:

```bash
npm run prisma:generate
```

5. Run database migrations (after setting a real `DATABASE_URL`):

```bash
npm run prisma:migrate -- --name init
```

Optional: seed demo records

```bash
npm run prisma:seed
```

6. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Google OAuth Setup (Step 2)

1. Create OAuth credentials in Google Cloud Console.
2. Add authorized redirect URI:
   - `http://localhost:3000/api/auth/callback/google`
3. Put credentials into `.env`:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
4. Visit `/signin` to log in.

## Step 3 Notes

- Dashboard now reads data from DB thread buckets (`needsFollowUp` and `replied`).
- Follow-up status is refreshed using default delay (2 days) on dashboard load.
- Thread upsert and validation helpers are in:
  - `lib/services/email-threads.ts`
  - `lib/validators/email-thread.ts`

## Available Scripts

- `npm run dev` - start dev server
- `npm run build` - production build
- `npm run start` - run production build
- `npm run lint` - run ESLint
- `npm run prisma:generate` - generate Prisma client
- `npm run prisma:migrate` - run Prisma migrations
- `npm run prisma:studio` - open Prisma Studio
