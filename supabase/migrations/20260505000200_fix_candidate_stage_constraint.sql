-- ============================================================
-- Migration: align candidates.stage CHECK with the app's stages
-- ============================================================
--
-- 20260504000200 added candidates_stage_chk with a stage list
-- (interview, withdrawn, ...) that does not match CandidateStage in
-- types/index.ts. The app writes ai_interview, phone_screen, technical and
-- onsite, which that constraint rejects. Replace it with the app's list.

ALTER TABLE public.candidates DROP CONSTRAINT IF EXISTS candidates_stage_chk;

ALTER TABLE public.candidates
  ADD CONSTRAINT candidates_stage_chk
  CHECK (stage IN (
    'applied', 'screening', 'ai_interview', 'phone_screen',
    'technical', 'onsite', 'offer', 'hired', 'rejected'
  ));
