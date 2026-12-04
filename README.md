# Lontario

An AI-assisted hiring tool for a single recruiter: post jobs, take applications, score candidates against the role with GPT-4o, run text-based AI interviews, and track everyone on a Kanban pipeline.

This is a portfolio project. It is not a hosted product, there is no live demo, and it has never been run by real recruiters at scale. You run your own copy against your own Supabase project and OpenAI key.

## What it does

- **Jobs and public applications.** Recruiters create jobs; candidates apply on a public page and upload a resume through a signed URL to a private bucket.
- **Resume parsing and scoring.** `POST /api/ai/parse-resume` extracts structured data; `POST /api/ai/score-candidate` scores a candidate against a job with a structured-output (Zod) GPT-4o call. The prompt asks the model to weigh skills (40%), experience (30%), education (15%) and keywords (15%); the weights are prompt instructions, not enforced in code.
- **Text interviews.** Generates 8 to 10 questions with scoring rubrics, gives the candidate a token link (no account needed), evaluates answers and produces a summary and recommendation for the recruiter.
- **Profile import.** Pulls public GitHub profile data; LinkedIn lookup works only if you provide a Proxycurl key.
- **Pipeline.** Drag-and-drop Kanban over the candidate stages.
- **Guard rails.** An AI spend budget guard, response caching, rate limiting on public endpoints, and candidate-supplied text is delimited and marked as untrusted in prompts.

## Tech stack

Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript, Tailwind CSS and shadcn/ui, TanStack Query, Zustand, Supabase (Postgres, Auth, Storage), OpenAI GPT-4o, Vitest, Playwright.

## Running it

Prerequisites: Node 20+, pnpm 10, a Supabase project, an OpenAI API key.

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local   # then fill in the required values
pnpm dev
```

### Database

The schema is in `supabase/migrations/`. Apply the files in filename order to a fresh Supabase project (Supabase CLI, or paste them into the SQL editor).

`00000000000000_base_schema.sql` is a reconstruction: the original tables were created by hand and never committed, so it was rebuilt from the TypeScript types and the later migrations. It applies cleanly with the rest of the folder on a scratch Postgres with a stub `auth` schema, but it was not compared against the original database. Read its header before trusting it.

### First recruiter

New sign-ups are always created as `candidate`; the role cannot be chosen at registration. After registering, promote yourself once in the Supabase SQL editor:

```sql
UPDATE public.profiles SET role = 'recruiter' WHERE email = 'you@example.com';
```

Without that, the dashboard has no data access. See [docs/SECURITY.md](docs/SECURITY.md).

### Environment

See `.env.example`. Required: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`. Everything else is optional. For email in production you must set a verified-domain `EMAIL_FROM`; otherwise sends are refused. Application and interview emails are best-effort, and routes report when nothing was sent.

## Scripts

```bash
pnpm dev            # dev server
pnpm build          # production build
pnpm lint           # eslint
npx tsc --noEmit    # typecheck
pnpm test           # unit tests (watch)
pnpm test:coverage  # unit tests with coverage thresholds
```

CI (`.github/workflows/test.yml`) runs typecheck, lint and the unit tests with coverage. The Playwright end-to-end specs in `e2e/` are not run in CI because they need a live Supabase project; run `npx playwright install` once to fetch browsers, then run them locally with `pnpm test:e2e` against your own instance.

## Layout

```
app/            routes: (auth), (dashboard), (public), (marketing), interview/[token], api/
components/     UI by feature (ui/, jobs/, interview/, landing/, ...)
lib/ai/         OpenAI calls, scoring, budget guard, cache, GitHub/LinkedIn fetchers
lib/supabase/   server, admin and browser clients, auth helpers
supabase/       migrations
tests/, e2e/    unit/integration tests and Playwright specs
proxy.ts        auth gate and security headers
```

## Known limits

- Single recruiter only; no teams or organizations.
- PDF/DOCX text extraction is not built. Resumes can be uploaded and stored, but their text is not parsed.
- Interview invites are not emailed. The recruiter shares the interview token link with the candidate. Only the reminder cron and application-received emails send mail.
- The hosted version that once existed is gone. Nothing here is deployed.
- Interview email sending and the cron reminders depend on a configured Resend account and were not exercised end to end here.
- Background scoring after an application may run with a client that does not satisfy RLS; verify it against your own database before relying on it.
- `lib/normalize.ts` holds the UI-side candidate and job types and the snake_case/camelCase normalizers; it contains no sample data.

## License

MIT, see [LICENSE](LICENSE).

Built by Lucas Krawczak ([Advance Labs](https://advancelabs.dev)).
