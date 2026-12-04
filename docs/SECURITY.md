# Security model

Lontario is built around a single recruiter. There is no multi-tenant or organization model. This page describes what the code and migrations actually enforce.

## Roles

`profiles.role` is the `user_role` enum. Only `recruiter` carries privileges. Every other role (`candidate` by default) is treated as an ordinary signed-in user with no access to hiring data.

New accounts are always created as `candidate`. The `handle_new_user()` trigger (`supabase/migrations/20260505000100_force_candidate_role_on_signup.sql`) ignores any role sent in signup metadata, and the register page no longer offers a role. The first recruiter is promoted by hand:

```sql
UPDATE public.profiles SET role = 'recruiter' WHERE email = 'you@example.com';
```

If this database existed before the forced-candidate-role migration, audit who already holds elevated roles:

```sql
select email, role from profiles where role in ('recruiter', 'admin');
```

`requireRecruiter()` admits only `recruiter`; it no longer admits `admin`, so an `admin` account without a `recruiter` role loses dashboard access.

A profile owner can edit their own profile but not change their own role (`Profile owner can update` policy).

## Row Level Security

RLS is enabled on every table. Access is decided by `public.is_recruiter()`, a `SECURITY DEFINER` function that is true when `auth.uid()` owns a profile with `role = 'recruiter'` (`20260504000300_rls_singleuser.sql`).

| Table | Anonymous | Signed-in non-recruiter | Recruiter |
|---|---|---|---|
| `jobs` | read active jobs | read active jobs | full access |
| `candidates` | none | none | full access |
| `ai_interviews` | none | none | full access |
| `interview_questions`, `pregenerated_questions` | none | none | full access |
| `profiles` | none | read and update own row (role locked) | own row |
| `waitlist` | none (written by the server with the service role) | none | read |

Profile INSERT and DELETE have no policy for client roles. Inserts happen through the signup trigger; anything else uses the service role.

## Storage

- `resumes` (private): anonymous applicants upload through a short-lived signed URL; only recruiters can read or delete.
- `avatars` (public read): users manage files under their own user id.

## Candidate access without an account

Candidates never sign in. Two server routes are reachable without a session, gated by an unguessable per-interview token instead:

- `POST /api/interviews/<id>/start`
- `POST /api/interviews/<id>/submit`

`proxy.ts` allows exactly those two shapes (`lib/security/public-api.ts`, with unit tests); every other `/api/*` route requires a session unless it is under `/api/public`, `/api/waitlist`, `/api/auth` or `/api/cron`. These handlers require the interview's `access_token` in the request body, look the interview up with the service-role client, and reject an unknown or mismatched token. Cron routes require `CRON_SECRET`.

## Other measures

- Public form endpoints are rate limited (Upstash Redis) on a hashed IP; limiting is skipped in development when Redis is not configured.
- Candidate-supplied text sent to the model is delimited and the system prompt tells the model to treat it as data (`lib/ai/untrusted.ts`). This reduces prompt injection; it does not eliminate it.
- The apply route only accepts a resume path inside the job's own upload prefix.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only. Never expose it to the browser.

## Known limits

- Not audited by a third party and not verified against a live database in this repository's current state.
- Email is optional. In production a verified `EMAIL_FROM` is required or sends are refused.

## Reporting an issue

Open a GitHub issue, or contact the maintainer privately if it is sensitive.
