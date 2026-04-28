-- ═══════════════════════════════════════════════════════════════
-- Jagir — Initial Schema
-- Run this in the Supabase SQL Editor for your project.
-- ═══════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────────────────
-- PROFILES
-- 1:1 with auth.users, auto-created on signup via trigger
-- ─────────────────────────────────────────────────────────────
CREATE TABLE public.profiles (
  id                    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                 TEXT NOT NULL,
  first_name            TEXT,
  last_name             TEXT,
  avatar_url            TEXT,

  -- Location
  country               TEXT,
  country_code          TEXT,    -- ISO 3166-1 alpha-2 (e.g. 'ie', 'us', 'gb')
  city                  TEXT,

  -- Professional profile
  industry              TEXT,
  job_titles            TEXT[],  -- e.g. ["Software Engineer", "Backend Developer"]
  education_level       TEXT CHECK (education_level IN (
                          'high_school','associate','bachelor','master','phd','other'
                        )),
  years_experience      INTEGER,
  salary_min            INTEGER,
  salary_max            INTEGER,
  salary_currency       TEXT DEFAULT 'USD',

  -- CV
  cv_url                TEXT,    -- Supabase Storage path
  cv_text               TEXT,    -- Raw extracted text (used by all AI features)
  cv_extracted_data     JSONB,   -- Structured Claude extraction output

  -- Onboarding state
  onboarding_completed  BOOLEAN DEFAULT FALSE,
  onboarding_step       TEXT DEFAULT 'location',

  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);


-- ─────────────────────────────────────────────────────────────
-- APPLICATIONS
-- Tracks job applications with status pipeline
-- ─────────────────────────────────────────────────────────────
CREATE TABLE public.applications (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,

  -- Job info (denormalized — external jobs don't live in our DB)
  job_id            TEXT,         -- Adzuna job ID (nullable for manual entries)
  job_title         TEXT NOT NULL,
  company_name      TEXT NOT NULL,
  job_url           TEXT,
  job_location      TEXT,
  salary_shown      TEXT,         -- Raw salary string from listing

  -- Application details
  status            TEXT NOT NULL DEFAULT 'applied' CHECK (status IN (
                      'applied', 'recruiter_screen', 'interview_loop', 'offer', 'rejection'
                    )),
  applied_date      DATE DEFAULT CURRENT_DATE,
  notes             TEXT,

  -- Tailored CV
  tailored_cv_url   TEXT,

  -- Interview tracking
  next_interview_at TIMESTAMPTZ,

  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "applications_all_own" ON public.applications
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Index for dashboard count query
CREATE INDEX idx_applications_user_status ON public.applications(user_id, status);


-- ─────────────────────────────────────────────────────────────
-- SAVED JOBS
-- Bookmarked Adzuna jobs (snapshot of full job object)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE public.saved_jobs (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id    TEXT NOT NULL,
  job_data  JSONB NOT NULL,   -- Full Adzuna job object
  saved_at  TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE (user_id, job_id)
);

ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "saved_jobs_all_own" ON public.saved_jobs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);


-- ─────────────────────────────────────────────────────────────
-- QUOTES
-- Pre-seeded motivational quote pool (no per-request AI calls)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE public.quotes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text        TEXT NOT NULL,
  author      TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Public read access (no sensitive data)
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quotes_select_all" ON public.quotes FOR SELECT USING (true);

-- Seed with initial quotes (add more via Supabase dashboard)
INSERT INTO public.quotes (text, author) VALUES
  ('Every application is a step forward, not just a shot in the dark.', 'Jagir AI'),
  ('Your next opportunity is already waiting — you just need to find it.', 'Jagir AI'),
  ('Rejection is redirection. Keep going.', 'Jagir AI'),
  ('The job search is a numbers game. Play it with intention.', 'Jagir AI'),
  ('Preparation meets opportunity. You are preparing right now.', 'Jagir AI'),
  ('Each interview is practice for the one that will change your life.', 'Jagir AI'),
  ('You do not find the right job by waiting. You find it by looking.', 'Jagir AI'),
  ('A well-crafted application is an act of self-belief.', 'Jagir AI'),
  ('Your skills did not vanish with your last role. They are waiting to shine.', 'Jagir AI'),
  ('Every "no" narrows the path to your "yes".', 'Jagir AI'),
  ('The right company is also looking for you.', 'Jagir AI'),
  ('Consistency in the search beats perfection in a single application.', 'Jagir AI'),
  ('Your story is not finished. The best chapter is still being written.', 'Jagir AI'),
  ('Confidence is not the absence of doubt — it is applying anyway.', 'Jagir AI'),
  ('Small steps every day outperform frantic effort once a week.', 'Jagir AI');


-- ─────────────────────────────────────────────────────────────
-- TRIGGERS
-- ─────────────────────────────────────────────────────────────

-- Auto-create profile row when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at on profiles and applications
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ─────────────────────────────────────────────────────────────
-- STORAGE BUCKETS
-- Create these in Supabase Dashboard → Storage, or via CLI:
--   supabase storage create cv-uploads --private
--   supabase storage create generated-cvs --private
--
-- Storage RLS for cv-uploads bucket:
--   Allow INSERT: (auth.uid()::text = (storage.foldername(name))[1])
--   Allow SELECT: (auth.uid()::text = (storage.foldername(name))[1])
--   Allow DELETE: (auth.uid()::text = (storage.foldername(name))[1])
--
-- File path convention: {user_id}/original.pdf
-- ─────────────────────────────────────────────────────────────
