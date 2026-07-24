-- 1. Table create karein agar pehle se nahi hai
CREATE TABLE IF NOT EXISTS public.students (
  id uuid NOT NULL PRIMARY KEY,
  college_id uuid,
  enrollment_number text,
  full_name text,
  phone text,
  personal_email text,
  branch text,
  specialization text,
  graduation_year integer,
  cgpa numeric,
  tenth_percentage numeric,
  twelfth_percentage numeric,
  diploma_percentage numeric,
  active_backlogs integer DEFAULT 0,
  total_backlogs integer DEFAULT 0,
  resume_url text,
  linkedin_url text,
  github_url text,
  portfolio_url text,
  placement_status text DEFAULT 'UNPLACED'::text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  status text DEFAULT 'Invited'::text,
  dob date,
  gender text,
  alternate_phone text,
  address text,
  city text,
  state text,
  pincode text,
  nationality text,
  differently_abled boolean DEFAULT false,
  nss_ncc text,
  gap_year integer,
  gap_reason text,
  sem1 numeric,
  sem2 numeric,
  sem3 numeric,
  sem4 numeric,
  sem5 numeric,
  sem6 numeric,
  sem7 numeric,
  sem8 numeric,
  career_goal text,
  preferred_locations text[],
  preferred_job_type text,
  expected_salary text,
  interested_domains text[],
  photo_url text,
  father_name text,
  father_occupation text,
  father_phone text,
  mother_name text,
  mother_occupation text,
  mother_phone text,
  annual_family_income text,
  siblings integer,
  student_id uuid DEFAULT gen_random_uuid(),
  approval_status text DEFAULT 'pending'::text
);

-- 2. RLS Enable karein
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- 3. Purani policies saaf karein (takrar na ho)
DROP POLICY IF EXISTS "Allow students and TPOs to view" ON public.students;
DROP POLICY IF EXISTS "Allow student and TPO to update" ON public.students;
DROP POLICY IF EXISTS "Allow TPOs to insert students" ON public.students;
DROP POLICY IF EXISTS "Allow TPOs to delete students" ON public.students;

-- 4. NEW POLICIES
CREATE POLICY "Allow students and TPOs to view" 
ON public.students FOR SELECT 
USING ((auth.uid() = id) OR ((SELECT profiles.role FROM public.profiles WHERE profiles.id = auth.uid()) = 'TPO'));

CREATE POLICY "Allow student and TPO to update" 
ON public.students FOR UPDATE 
USING ((auth.uid() = id) OR ((SELECT profiles.role FROM public.profiles WHERE profiles.id = auth.uid()) = 'TPO'));

CREATE POLICY "Allow TPOs to insert students" 
ON public.students FOR INSERT 
WITH CHECK (((SELECT profiles.role FROM public.profiles WHERE profiles.id = auth.uid()) = 'TPO'));

CREATE POLICY "Allow TPOs to delete students" 
ON public.students FOR DELETE 
USING ((auth.role() = 'service_role') OR ((SELECT profiles.role FROM public.profiles WHERE profiles.id = auth.uid()) = 'TPO'));
