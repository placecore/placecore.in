-- 1. Table create karein agar pehle se nahi hai
CREATE TABLE IF NOT EXISTS public.placement_drives (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  college_id uuid,
  company_name text NOT NULL,
  company_website text NOT NULL,
  job_role text NOT NULL,
  job_description text NOT NULL,
  department text,
  eligible_batch integer[] DEFAULT '{2026}'::integer[],
  eligible_courses text[] DEFAULT '{}'::text[],
  min_cgpa numeric DEFAULT 0,
  registration_deadline timestamp with time zone,
  drive_date date,
  work_locations text[] DEFAULT '{}'::text[],
  working_days text DEFAULT 'Monday to Saturday'::text,
  registration_link text,
  status text DEFAULT 'Open'::text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  created_by uuid
);

-- 2. RLS Enable karein
ALTER TABLE public.placement_drives ENABLE ROW LEVEL SECURITY;

-- 3. Purani policies saaf karein (takrar na ho)
DROP POLICY IF EXISTS "Allow authenticated users to view drives" ON public.placement_drives;
DROP POLICY IF EXISTS "Allow TPOs to manage drives" ON public.placement_drives;

-- 4. NEW POLICIES
CREATE POLICY "Allow authenticated users to view drives" 
ON public.placement_drives FOR SELECT 
USING (true);

CREATE POLICY "Allow TPOs to manage drives" 
ON public.placement_drives FOR ALL 
USING (((SELECT profiles.role FROM public.profiles WHERE profiles.id = auth.uid())) = 'TPO');
