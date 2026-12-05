-- ============================================================================
-- Base schema (RECONSTRUCTED)
-- ============================================================================
--
-- The original schema was created by hand in the Supabase dashboard and was
-- never committed. This file reconstructs the state the later migrations in
-- this folder expect to start from, so that a fresh Supabase project can run
-- the whole folder in filename order.
--
-- How it was reconstructed:
--   * Table and column names, nullability and defaults come from the entity
--     interfaces in types/index.ts and from the columns the code reads/writes.
--   * Columns that later migrations add (candidates.avatar_url,
--     candidates.question_generation_status, jobs.is_archived,
--     ai_interviews scheduling and review columns, profiles.organization_id)
--     are deliberately NOT here; the migrations add them.
--   * pregenerated_questions is created by 20260130000500_add_pregenerated_questions.sql.
--   * The user_role enum and profiles.role are created here, not left to
--     20260203000300_update_user_roles.sql. That file sorts AFTER 20260203000100 and
--     20260203000200 (which already reference user_role), so on a fresh database the
--     enum has to exist first. update_user_roles.sql is guarded and becomes a no-op
--     for the type and column conversion.
--   * ai_interviews.status has no CHECK here; 20260130000300_add_interview_scheduling.sql
--     adds it.
--   * Foreign keys on profiles.id and jobs.created_by exist here because
--     20260130000600_remove_profile_fk_for_mvp.sql drops them and 20260504000200 re-adds them.
--
-- What could NOT be inferred (verify against your own project before relying on it):
--   * Exact original CHECK constraints, indexes and column order.
--   * Any updated_at triggers. None are created here; the app sets updated_at.
--   * A `notifications` table. 20260203000100 enables RLS on it only if it exists
--     (types/index.ts does not describe it), so it is not created here.
--   * Original RLS policies. 20260203000200 and 20260504000300 define the policies.
--
-- This reconstruction has been applied together with the later migrations on a
-- scratch local Postgres with a stub `auth` schema. It has not been compared
-- to the original hosted database, which no longer exists.
-- ============================================================================

-- Stand-in for Supabase's auth.users is NOT created here; this file expects to
-- run on a Supabase project where auth.users already exists.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE public.user_role AS ENUM ('candidate', 'recruiter', 'hiring_manager', 'admin');
  END IF;
END$$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id                       UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                    TEXT NOT NULL,
  full_name                TEXT,
  company_name             TEXT,
  role                     public.user_role NOT NULL DEFAULT 'candidate',
  avatar_url               TEXT,
  timezone                 TEXT NOT NULL DEFAULT 'UTC',
  notification_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.jobs (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by               UUID NOT NULL REFERENCES public.profiles(id),
  title                    TEXT NOT NULL,
  slug                     TEXT,
  level                    TEXT,
  department               TEXT,
  location                 TEXT,
  location_type            TEXT,
  employment_type          TEXT,
  description              TEXT NOT NULL DEFAULT '',
  responsibilities         TEXT[],
  required_skills          TEXT[] NOT NULL DEFAULT '{}',
  nice_to_have_skills      TEXT[] NOT NULL DEFAULT '{}',
  ai_generated_description BOOLEAN NOT NULL DEFAULT FALSE,
  salary_min               INTEGER,
  salary_max               INTEGER,
  salary_currency          TEXT NOT NULL DEFAULT 'USD',
  show_salary              BOOLEAN NOT NULL DEFAULT FALSE,
  status                   TEXT NOT NULL DEFAULT 'draft',
  is_featured              BOOLEAN NOT NULL DEFAULT FALSE,
  application_deadline     TIMESTAMPTZ,
  screening_questions      JSONB NOT NULL DEFAULT '[]'::jsonb,
  require_cover_letter     BOOLEAN NOT NULL DEFAULT FALSE,
  require_linkedin         BOOLEAN NOT NULL DEFAULT FALSE,
  require_github           BOOLEAN NOT NULL DEFAULT FALSE,
  total_applicants         INTEGER NOT NULL DEFAULT 0,
  active_candidates        INTEGER NOT NULL DEFAULT 0,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at             TIMESTAMPTZ,
  closed_at                TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.candidates (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id             UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  email              TEXT NOT NULL,
  full_name          TEXT NOT NULL,
  phone              TEXT,
  location           TEXT,
  linkedin_url       TEXT,
  github_url         TEXT,
  portfolio_url      TEXT,
  resume_url         TEXT,
  resume_filename    TEXT,
  resume_text        TEXT,
  cover_letter       TEXT,
  screening_answers  JSONB NOT NULL DEFAULT '{}'::jsonb,
  ai_score           NUMERIC,
  ai_score_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  ai_summary         TEXT,
  ai_strengths       TEXT[],
  ai_concerns        TEXT[],
  extracted_skills   TEXT[],
  years_of_experience NUMERIC,
  education_level    TEXT,
  stage              TEXT NOT NULL DEFAULT 'applied',
  rejection_reason   TEXT,
  rejection_feedback TEXT,
  source             TEXT NOT NULL DEFAULT 'direct',
  referrer_id        UUID,
  utm_source         TEXT,
  utm_medium         TEXT,
  utm_campaign       TEXT,
  last_activity_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_starred         BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived        BOOLEAN NOT NULL DEFAULT FALSE,
  applied_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_interviews (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id        UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
  job_id              UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  model_used          TEXT NOT NULL DEFAULT 'gpt-4o',
  total_questions     INTEGER NOT NULL DEFAULT 0,
  status              TEXT NOT NULL DEFAULT 'pending',
  questions_answered  INTEGER NOT NULL DEFAULT 0,
  access_token        TEXT NOT NULL,
  expires_at          TIMESTAMPTZ NOT NULL,
  overall_score       NUMERIC,
  ai_summary          TEXT,
  strengths           TEXT[],
  concerns            TEXT[],
  recommendation      TEXT,
  sent_at             TIMESTAMPTZ,
  started_at          TIMESTAMPTZ,
  completed_at        TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.interview_questions (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id            UUID NOT NULL REFERENCES public.ai_interviews(id) ON DELETE CASCADE,
  question_text           TEXT NOT NULL,
  question_context        TEXT,
  category                TEXT,
  difficulty              TEXT,
  question_order          INTEGER NOT NULL,
  estimated_time_minutes  INTEGER NOT NULL DEFAULT 5,
  scoring_rubric          JSONB NOT NULL DEFAULT '{}'::jsonb,
  candidate_answer        TEXT,
  answered_at             TIMESTAMPTZ,
  time_spent_seconds      INTEGER,
  ai_score                NUMERIC,
  ai_feedback             TEXT,
  ai_evaluation_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.candidate_activities (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id  UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
  performed_by  UUID,
  activity_type TEXT NOT NULL,
  metadata      JSONB NOT NULL DEFAULT '{}'::jsonb,
  old_value     TEXT,
  new_value     TEXT,
  notes         TEXT,
  is_internal   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.candidate_comments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id    UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
  author_id       UUID NOT NULL REFERENCES public.profiles(id),
  content         TEXT NOT NULL,
  mentioned_users UUID[] NOT NULL DEFAULT '{}',
  is_edited       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
