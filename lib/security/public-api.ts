/**
 * @fileoverview Which /api routes skip the recruiter-session check in proxy.ts.
 *
 * Candidates taking an interview have no Supabase session. Their requests carry
 * an interview `access_token`, which the route handlers themselves validate
 * (see app/api/interviews/[id]/start and /submit). Only those two sub-paths are
 * opened here, never the rest of /api/interviews.
 *
 * @module lib/security/public-api
 */

const PUBLIC_API_PREFIXES = [
  "/api/public",
  "/api/waitlist",
  "/api/auth",
  "/api/cron", // has its own secret check inside the handler
] as const;

/** /api/interviews/<token>/start and /api/interviews/<token>/submit, nothing else. */
const TOKEN_GATED_INTERVIEW_PATH = /^\/api\/interviews\/[^/]+\/(start|submit)\/?$/;

export function isPublicApi(pathname: string): boolean {
  return (
    PUBLIC_API_PREFIXES.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`)
    ) || TOKEN_GATED_INTERVIEW_PATH.test(pathname)
  );
}
