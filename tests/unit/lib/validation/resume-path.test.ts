import { describe, it, expect } from "vitest";
import { isValidResumePath } from "@/lib/validation/resume-path";

const JOB = "11111111-1111-4111-8111-111111111111";
const OTHER_JOB = "22222222-2222-4222-8222-222222222222";
const FILE = "33333333-3333-4333-8333-333333333333";

describe("isValidResumePath", () => {
  it.each(["pdf", "doc", "docx"])("accepts a .%s for the same job", (ext) => {
    expect(isValidResumePath(`applications/${JOB}/${FILE}.${ext}`, JOB)).toBe(true);
  });

  it("rejects a path under a different job", () => {
    expect(isValidResumePath(`applications/${OTHER_JOB}/${FILE}.pdf`, JOB)).toBe(false);
  });

  it.each([
    `applications/${JOB}/${FILE}.exe`,
    `applications/${JOB}/${FILE}.pdf/extra`,
    `applications/${JOB}/../${OTHER_JOB}/${FILE}.pdf`,
    `applications/${JOB}/not-a-uuid.pdf`,
    `avatars/${JOB}/${FILE}.pdf`,
    `/applications/${JOB}/${FILE}.pdf`,
    `applications/${JOB}/${FILE}.pdf\n`,
    "",
  ])("rejects %j", (path) => {
    expect(isValidResumePath(path, JOB)).toBe(false);
  });
});
