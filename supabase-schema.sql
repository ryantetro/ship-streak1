-- ShipStreak Database Schema - Adapted for Existing Tables
-- Run this in your Supabase SQL Editor

-- NOTE: You already have profiles and streak_logs tables.
-- This script adds the missing columns and functions needed for ShipStreak.

-- 1. Add missing columns to profiles table (if they don't exist)
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS streak_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS best_streak integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_sync_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS freeze_credits integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS display_name text,
  ADD COLUMN IF NOT EXISTS twitter_linked boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS twitter_oauth_token text,
  ADD COLUMN IF NOT EXISTS twitter_oauth_secret text;

-- 2. Make twitter_handle nullable for email-only users
ALTER TABLE public.profiles 
  ALTER COLUMN twitter_handle DROP NOT NULL;

-- 3. Ensure twitter_handle is unique when present (if not already)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'profiles_twitter_handle_key'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_twitter_handle_key UNIQUE (twitter_handle);
  END IF;
END $$;

-- 3. Enable Row Level Security (RLS) if not already enabled
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streak_logs ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies if they exist and recreate
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile." ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own logs." ON public.streak_logs;
DROP POLICY IF EXISTS "Users can insert their own logs." ON public.streak_logs;

-- Create new policies
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile." ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile." ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view their own logs." ON public.streak_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own logs." ON public.streak_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 5. Helper Function: Increment Streak
-- This will be called by your API when a #buildinpublic tweet is verified
CREATE OR REPLACE FUNCTION increment_streak(user_uuid uuid, tweet_id_param text)
RETURNS void AS $$
BEGIN
  -- Insert the streak log record
  INSERT INTO public.streak_logs (user_id, tweet_id, check_date)
  VALUES (user_uuid, tweet_id_param, CURRENT_DATE)
  ON CONFLICT (tweet_id) DO NOTHING;
  
  -- Update the profile
  UPDATE public.profiles
  SET 
    streak_count = streak_count + 1,
    last_sync_at = now(),
    best_streak = GREATEST(best_streak, streak_count + 1),
    updated_at = now()
  WHERE id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Helper Function: Check and Reset Streaks (Cron Job)
CREATE OR REPLACE FUNCTION check_and_reset_streaks()
RETURNS void AS $$
BEGIN
  -- Step A: Use a freeze credit for those who missed their window
  UPDATE public.profiles
  SET 
    freeze_credits = freeze_credits - 1,
    last_sync_at = now(),
    updated_at = now()
  WHERE 
    last_sync_at < now() - INTERVAL '24 hours'
    AND freeze_credits > 0
    AND streak_count > 0;

  -- Step B: Kill the streak for everyone else who missed the window
  UPDATE public.profiles
  SET 
    streak_count = 0,
    updated_at = now()
  WHERE 
    last_sync_at < now() - INTERVAL '24 hours'
    AND streak_count > 0;
END;
$$ LANGUAGE plpgsql;

-- 7. Enable pg_cron extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 8. Drop existing cron job if it exists and recreate
SELECT cron.unschedule('reset-daily-streaks') WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'reset-daily-streaks'
);

-- Schedule the job to run every night at midnight (UTC)
SELECT cron.schedule(
  'reset-daily-streaks',
  '0 0 * * *',
  'SELECT check_and_reset_streaks();'
);

-- 9. Create indexes for performance (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_profiles_streak_count ON public.profiles(streak_count DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_last_sync ON public.profiles(last_sync_at);
CREATE INDEX IF NOT EXISTS idx_streak_logs_user_id ON public.streak_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_streak_logs_tweet_id ON public.streak_logs(tweet_id);

-- 10. Create a function to get leaderboard
CREATE OR REPLACE FUNCTION get_leaderboard(limit_count integer DEFAULT 10)
RETURNS TABLE (
  id uuid,
  twitter_handle text,
  display_name text,
  avatar_url text,
  streak_count integer,
  best_streak integer,
  rank bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.twitter_handle,
    p.display_name,
    p.avatar_url,
    p.streak_count,
    p.best_streak,
    row_number() OVER (ORDER BY p.streak_count DESC, p.best_streak DESC) as rank
  FROM public.profiles p
  WHERE p.streak_count > 0
  ORDER BY p.streak_count DESC, p.best_streak DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Done! Your database is now ready for ShipStreak.
-- The script safely adds only what's missing and updates functions.
