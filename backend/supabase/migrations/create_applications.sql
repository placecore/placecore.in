-- 1. Table create karein agar pehle se nahi hai
CREATE TABLE IF NOT EXISTS public.applications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  drive_id uuid,
  student_id uuid,
  college_id uuid,
  status text DEFAULT 'PENDING'::text,
  applied_at timestamp with time zone DEFAULT now()
);

-- 2. RLS Enable karein
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- 3. Purani policies saaf karein (takrar na ho)
DROP POLICY IF EXISTS "TPOs can view applicants of their college" ON public.applications;

-- 4. NEW POLICIES
CREATE POLICY "TPOs can view applicants of their college" 
ON public.applications FOR SELECT 
USING ((auth.jwt() ->> 'college_id') = college_id::text);
