-- 1. Table create karein agar pehle se nahi hai
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid NOT NULL PRIMARY KEY,
  email text,
  role text,
  full_name text,
  created_at timestamp with time zone DEFAULT now(),
  password character varying
);

-- 2. RLS Enable karein
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Purani policies saaf karein (takrar na ho)
DROP POLICY IF EXISTS "Enable read access for all users" ON public.profiles;

-- 4. NEW POLICIES
CREATE POLICY "Enable read access for all users" 
ON public.profiles FOR SELECT 
USING (true);
