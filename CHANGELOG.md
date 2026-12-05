# Changelog

## 2026-12-05 — Share-ready cleanup

Prepared the repository to be shared as an open-source portfolio project.

### Security
- New accounts are always created as `candidate`. Only the `recruiter` role can reach recruiter API routes; every non-public route checks it.
- Only `/api/interviews/<token>/start` and `/submit` are reachable without a session, and both are token-gated.
- Interview start returns only the fields a candidate needs. Scoring rubrics, AI scores and recruiter IDs are no longer sent.
- Interview submit caps answer count and length, rejects duplicate questions, claims the interview atomically, releases the claim if saving fails, stores failed AI evaluations as unscored instead of a default value, and evaluates answers in batches of 5.
- Uploaded resume paths are validated against the job they belong to.
- Candidate-supplied text is delimited in AI prompts to reduce prompt injection.
- In production, email sending requires a real `EMAIL_FROM` sender.

### Product and copy
- Removed placeholder copy, buttons with no action, and the unused waitlist feature.
- Job cards link to the recruiter dashboard; Share copies the public job link.
- Interviews without a score show "Not scored".
- README, landing page and legal pages agree on what is and is not built. Privacy and Terms are marked as template text and name OpenAI, Supabase and Sentry as processors.

### Setup
- Added a base schema migration so the database can be built from scratch.
- Renamed every migration to a unique version so the Supabase CLI accepts the folder. Apply order is unchanged.
- Added `.env.example`, an MIT `LICENSE`, `docs/SECURITY.md`, and a rewritten README.
- CI runs typecheck, lint and unit tests with coverage.
- Renamed `lib/mock-data.ts` to `lib/normalize.ts`.

### Verified
- `tsc` clean, lint 0 errors, 220 tests pass with coverage thresholds, production build passes.
- All 19 migrations apply cleanly to a fresh Postgres in filename order.
