-- 1. Table create karein agar pehle se nahi hai
CREATE TABLE IF NOT EXISTS public.tpos (
  id uuid NOT NULL PRIMARY KEY,
  full_name text NOT NULL,
  email text NOT NULL,
  college_id uuid,
  status text DEFAULT 'Invited'::text,
  created_at timestamp with time zone DEFAULT now(),
  phone text,
  designation text DEFAULT 'Training & Placement Officer'::text,
  department text,
  profile_pic_url text,
  bio text
);

-- 2. RLS Enable karein
ALTER TABLE public.tpos ENABLE ROW LEVEL SECURITY;

-- 3. Purani policies saaf karein (takrar na ho)
DROP POLICY IF EXISTS "Allow service_role and superadmins" ON public.tpos;
DROP POLICY IF EXISTS "TPOs can view their own profile" ON public.tpos;
DROP POLICY IF EXISTS "TPOs can update their own profile" ON public.tpos;
DROP POLICY IF EXISTS "TPOs can select their own profile" ON public.tpos;
DROP POLICY IF EXISTS "Allow authenticated read" ON public.tpos;
DROP POLICY IF EXISTS "Superadmin insert TPO" ON public.tpos;
DROP POLICY IF EXISTS "Superadmin delete TPO" ON public.tpos;
DROP POLICY IF EXISTS "Superadmin update TPO" ON public.tpos;

-- 4. NEW POLICIES
CREATE POLICY "Allow service_role and superadmins" 
ON public.tpos FOR INSERT 
WITH CHECK (true);

CREATE POLICY "TPOs can view their own profile" 
ON public.tpos FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "TPOs can update their own profile" 
ON public.tpos FOR UPDATE 
USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "TPOs can select their own profile" 
ON public.tpos FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Allow authenticated read" 
ON public.tpos FOR SELECT 
USING (true);

CREATE POLICY "Superadmin insert TPO" 
ON public.tpos FOR INSERT 
WITH CHECK ((auth.jwt() ->> 'role' = 'superadmin') OR (auth.role() = 'service_role'));

CREATE POLICY "Superadmin delete TPO" 
ON public.tpos FOR DELETE 
USING ((auth.jwt() ->> 'role' = 'superadmin') OR (auth.role() = 'service_role'));

CREATE POLICY "Superadmin update TPO" 
ON public.tpos FOR UPDATE 
USING ((auth.jwt() ->> 'role' = 'superadmin') OR (auth.role() = 'service_role'));
