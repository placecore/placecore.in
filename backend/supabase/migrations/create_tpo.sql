-- 1. TPOs Table (References Auth.Users)
CREATE TABLE IF NOT EXISTS public.tpos (
  id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  college_id uuid REFERENCES public.colleges(id) ON DELETE SET NULL,
  status text DEFAULT 'Invited',
  created_at timestamp with time zone DEFAULT now()
);

-- 1. Purani policies ko saaf karein (taaki "already exists" error na aaye)
DROP POLICY IF EXISTS "Allow authenticated read" ON public.tpos;
DROP POLICY IF EXISTS "Superadmin add TPO" ON public.tpos;
DROP POLICY IF EXISTS "Superadmin delete TPO" ON public.tpos;

-- 2. Security Enable karein
ALTER TABLE public.tpos ENABLE ROW LEVEL SECURITY;

-- 3. Nayi Policies banayein

-- Sabhi login users data dekh sakte hain
CREATE POLICY "Allow authenticated read" 
ON public.tpos FOR SELECT 
USING (auth.role() = 'authenticated');

-- Sirf Superadmin hi TPO add (insert) kar sakta hai
CREATE POLICY "Superadmin add TPO" 
ON public.tpos FOR INSERT 
WITH CHECK (auth.jwt() ->> 'role' = 'superadmin');

-- Sirf Superadmin hi TPO delete kar sakta hai
CREATE POLICY "Superadmin delete TPO" 
ON public.tpos FOR DELETE 
USING (auth.jwt() ->> 'role' = 'superadmin');