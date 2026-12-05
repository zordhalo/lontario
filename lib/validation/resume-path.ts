/**
 * @fileoverview Validate a client-supplied resume storage path.
 *
 * The public apply form uploads straight to a signed URL, then sends the
 * resulting path back in the apply request. The path is stored on
 * `candidates.resume_url`, and the recruiter UI later signs it. Without this
 * check an applicant could point `resume_url` at any object in the bucket,
 * including another applicant's resume.
 *
 * @module lib/validation/resume-path
 */

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const RESUME_PATH = new RegExp(
  `^applications/(${UUID})/${UUID}\\.(pdf|docx?)$`,
  "i"
);

/** True only for `applications/<jobId>/<uuid>.(pdf|doc|docx)` for this exact job. */
export function isValidResumePath(path: string, jobId: string): boolean {
  const match = RESUME_PATH.exec(path);
  return match !== null && match[1].toLowerCase() === jobId.toLowerCase();
}
