-- ══════════════════════════════════════════════════════════════
-- Jagir — Delete a specific user (for re-signup during testing)
-- Run in: Supabase Dashboard → SQL Editor
-- ══════════════════════════════════════════════════════════════

-- Replace the email below with the account you want to remove
DO $$
DECLARE
  target_email TEXT := 'your@email.com';  -- ← CHANGE THIS
  target_id    UUID;
BEGIN
  SELECT id INTO target_id FROM auth.users WHERE email = target_email;

  IF target_id IS NULL THEN
    RAISE NOTICE 'No user found with email: %', target_email;
    RETURN;
  END IF;

  -- Delete cascades: profiles → applications, saved_jobs (via FK)
  DELETE FROM auth.users WHERE id = target_id;

  RAISE NOTICE 'Deleted user % (%)', target_email, target_id;
END $$;


-- ── OR: truncate ALL data (full reset, use with care) ──────────
-- Uncomment only if you want to wipe everything:

-- TRUNCATE public.applications, public.saved_jobs, public.profiles RESTART IDENTITY CASCADE;
-- DELETE FROM auth.users;
-- RAISE NOTICE 'All user data cleared.';
