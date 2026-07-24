-- 1. Table create karein agar pehle se nahi hai
CREATE TABLE IF NOT EXISTS public.notices (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  content text NOT NULL,
  is_pinned boolean DEFAULT false,
  college_id uuid,
  created_at timestamp with time zone DEFAULT now(),
  created_by uuid,
  updated_at timestamp with time zone DEFAULT now()
);

-- 2. RLS Enable karein
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

-- 3. Purani policies saaf karein (takrar na ho)
DROP POLICY IF EXISTS "Users can view notices of their college" ON public.notices;
DROP POLICY IF EXISTS "TPOs can insert notices for their college" ON public.notices;
DROP POLICY IF EXISTS "TPOs can update notices of their college" ON public.notices;
DROP POLICY IF EXISTS "TPOs can delete notices of their college" ON public.notices;
DROP POLICY IF EXISTS "notices_select_policy" ON public.notices;
DROP POLICY IF EXISTS "notices_insert_policy" ON public.notices;
DROP POLICY IF EXISTS "notices_update_policy" ON public.notices;
DROP POLICY IF EXISTS "notices_delete_policy" ON public.notices;

-- 4. NEW POLICIES
CREATE POLICY "Users can view notices of their college" 
ON public.notices FOR SELECT 
USING ((auth.jwt() ->> 'college_id') = college_id::text);

CREATE POLICY "TPOs can insert notices for their college" 
ON public.notices FOR INSERT 
WITH CHECK ((auth.jwt() ->> 'college_id') = college_id::text);

CREATE POLICY "TPOs can update notices of their college" 
ON public.notices FOR UPDATE 
USING ((auth.jwt() ->> 'college_id') = college_id::text) 
WITH CHECK ((auth.jwt() ->> 'college_id') = college_id::text);

CREATE POLICY "TPOs can delete notices of their college" 
ON public.notices FOR DELETE 
USING ((auth.jwt() ->> 'college_id') = college_id::text);

CREATE POLICY "notices_select_policy" 
ON public.notices FOR SELECT 
USING (college_id IN (SELECT tpos.college_id FROM public.tpos));

CREATE POLICY "notices_insert_policy" 
ON public.notices FOR INSERT 
WITH CHECK (EXISTS (SELECT 1));

CREATE POLICY "notices_update_policy" 
ON public.notices FOR UPDATE 
USING (EXISTS (SELECT 1));

CREATE POLICY "notices_delete_policy" 
ON public.notices FOR DELETE 
USING (EXISTS (SELECT 1));
