# Signal

A personal AI health coach for busy professionals. React + Vite + Tailwind frontend,
Supabase for auth/database/edge functions, Claude (claude-sonnet-4-20250514) for coaching.

## Stack

- **Frontend**: React (Vite) + Tailwind CSS, deployed to Vercel
- **Backend**: Supabase (Postgres + Auth + Edge Functions)
- **AI**: Anthropic Claude, called only from Supabase edge functions
- **Fonts**: Cormorant Garamond + Inter (Google Fonts)

## Project structure

```
src/
  components/   Orb, Layout, ProtocolCard, ReportCard, TypingIndicator
  context/       AuthContext
  data/          quotes.js
  lib/           supabase client, report/body-metrics helpers
  pages/         AuthPage, OnboardingPage, HomePage, CoachingPage, BodyPage
supabase/
  migrations/0001_init.sql   profiles, checkins, patterns, reports + RLS
  functions/coach            POST { user_id, message, ... } -> coaching response
  functions/generate-report  POST { user_id } -> weekly report
  functions/_shared           protocol library, prompt builder, pattern detection, parsing
```

## Setup

### 1. Create a Supabase project

In the Supabase SQL editor, run `supabase/migrations/0001_init.sql`. This creates the
four tables (`profiles`, `checkins`, `patterns`, `reports`) with row-level security
enabled so each user can only read/write their own rows.

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your Supabase project URL and anon key:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Deploy the edge functions

Install the Supabase CLI, then from the project root:

```
supabase login
supabase link --project-ref your-project-ref
supabase functions deploy coach
supabase functions deploy generate-report
```

### 4. Set the Anthropic API key as a Supabase secret

This key is never exposed to the client or stored in `.env` / Vercel:

```
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
```

> **Cost note**: this key is billed separately from any claude.ai subscription
> (Pro/Max plans do not include API usage). Usage here is pay-as-you-go and,
> for personal daily check-ins, should be small — but set a spend limit or
> budget alert at console.anthropic.com/settings/limits so it can't run away.

## Local development

```
npm install
npm run dev
```

## Deploy to Vercel

```
npm install -g vercel
vercel
```

Set these two environment variables in the Vercel project settings (Project ->
Settings -> Environment Variables):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

`ANTHROPIC_API_KEY` must NOT be set in Vercel — it lives only as a Supabase secret,
used inside the `coach` and `generate-report` edge functions.

Then deploy to production:

```
vercel --prod
```
