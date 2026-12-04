import { describe, it, expect } from "vitest";
import { isPublicApi } from "@/lib/security/public-api";

describe("isPublicApi", () => {
  it.each([
    "/api/public/apply",
    "/api/waitlist",
    "/api/cron/interview-reminders",
    "/api/interviews/3f1c2a9e-0000-4000-8000-000000000000/start",
    "/api/interviews/3f1c2a9e-0000-4000-8000-000000000000/submit",
    "/api/interviews/abc/submit/",
  ])("allows %s without a recruiter session", (path) => {
    expect(isPublicApi(path)).toBe(true);
  });

  it.each([
    "/api/interviews",
    "/api/interviews/schedule",
    "/api/interviews/abc",
    "/api/interviews/abc/review",
    "/api/interviews/abc/start/extra",
    "/api/interviews/abc/def/start",
    "/api/interviews//start",
    "/api/candidates",
    "/api/ai/score-candidate",
  ])("requires a recruiter session for %s", (path) => {
    expect(isPublicApi(path)).toBe(false);
  });
});
