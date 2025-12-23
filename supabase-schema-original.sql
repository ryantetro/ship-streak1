-- ORIGINAL SCHEMA (for reference)
-- This is what was already in your database

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  email text UNIQUE,
  full_name text,
  avatar_url text,
  twitter_handle text,
  current_streak integer DEFAULT 0,
  longest_streak integer DEFAULT 0,
  last_check_date date,
  is_pro boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);

CREATE TABLE public.streak_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  check_date date DEFAULT CURRENT_DATE,
  tweet_id text UNIQUE,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT streak_logs_pkey PRIMARY KEY (id),
  CONSTRAINT streak_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
