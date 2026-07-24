-- 1. Table create karein agar pehle se nahi hai
CREATE TABLE IF NOT EXISTS public.colleges (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  college_name text NOT NULL,
  college_code text UNIQUE NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);
 

-- 2. RLS Enable karein
ALTER TABLE public.colleges ENABLE ROW LEVEL SECURITY;

-- 3. Purani policies saaf karein (takrar na ho)
DROP POLICY IF EXISTS "Allow public select" ON public.colleges;
DROP POLICY IF EXISTS "Superadmin insert" ON public.colleges;


-- 4. NEW POLICIES (Superadmin Restricted)

-- Sabhi dekh sakte hain (TPOs, Students, etc.)
CREATE POLICY "Allow public select" 
ON public.colleges FOR SELECT 
USING (true);

-- Sirf Superadmin insert kar sakta hai
-- (Yahan hum check kar rahe hain ki user metadata mein role 'superadmin' hai ya nahi)
CREATE POLICY "Superadmin insert" 
ON public.colleges FOR INSERT 
WITH CHECK (auth.jwt() ->> 'role' = 'superadmin');

-- Sirf Superadmin delete kar sakta hai
-- Colleges table par Superadmin-only delete security
DROP POLICY IF EXISTS "Superadmin delete" ON public.colleges;

CREATE POLICY "Superadmin delete" 
ON public.colleges FOR DELETE 
USING (
  auth.uid() IN (
    SELECT id FROM public.profiles WHERE role = 'superadmin'
  )
);;