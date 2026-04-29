-- ══════════════════════════════════════════════════════════════
-- Jagir — Full data reset (wipes ALL users and app data)
-- Run in: Supabase Dashboard → SQL Editor
-- ⚠️  IRREVERSIBLE — do not run in production
-- ══════════════════════════════════════════════════════════════

-- 1. Clear app tables (FK order: children first)
TRUNCATE public.applications  RESTART IDENTITY CASCADE;
TRUNCATE public.saved_jobs    RESTART IDENTITY CASCADE;
TRUNCATE public.profiles      RESTART IDENTITY CASCADE;

-- 2. Delete all auth users (triggers & sessions included)
DELETE FROM auth.users;

-- 3. Confirm
DO $$ BEGIN
  RAISE NOTICE 'All user data cleared. quotes table preserved.';
END $$;
