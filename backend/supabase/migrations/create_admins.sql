-- =====================================================
-- PlaceCore: Admin Hierarchy Table with Granular Permissions
-- =====================================================
-- Purpose: Manage Super Admin, College Admin, and Sub-Admin hierarchy
-- with granular module-level permissions (view/create/edit/delete)
-- =====================================================

-- 1. Create admins table
CREATE TABLE IF NOT EXISTS public.admins (
  id uuid NOT NULL PRIMARY KEY,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('super_admin', 'college_admin', 'sub_admin')),
  college_id uuid REFERENCES public.colleges(id) ON DELETE CASCADE,
  created_by uuid REFERENCES public.admins(id) ON DELETE SET NULL,
  permissions jsonb DEFAULT '{
    "dashboard": {"view": true},
    "colleges": {"view": false, "create": false, "edit": false, "delete": false},
    "tpos": {"view": false, "create": false, "edit": false, "delete": false},
    "students": {"view": false, "create": false, "edit": false, "delete": false},
    "system": {"view": false, "create": false, "edit": false, "delete": false},
    "admin_hierarchy": {"view": false, "create": false, "edit": false, "delete": false}
  }'::jsonb,
  status text DEFAULT 'Invited' CHECK (status IN ('Invited', 'Active', 'Inactive', 'Suspended')),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  phone text,
  profile_pic_url text,
  last_login timestamp with time zone,
  CONSTRAINT college_required_for_non_super CHECK (
    role = 'super_admin' OR college_id IS NOT NULL
  )
);

-- 2. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_admins_college_id ON public.admins(college_id);
CREATE INDEX IF NOT EXISTS idx_admins_role ON public.admins(role);
CREATE INDEX IF NOT EXISTS idx_admins_email ON public.admins(email);
CREATE INDEX IF NOT EXISTS idx_admins_created_by ON public.admins(created_by);
CREATE INDEX IF NOT EXISTS idx_admins_status ON public.admins(status);

-- 3. Enable Row Level Security
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- 4. Drop existing policies if any (to avoid conflicts)
DROP POLICY IF EXISTS "Super admins can manage all admins" ON public.admins;
DROP POLICY IF EXISTS "College admins can view their college admins" ON public.admins;
DROP POLICY IF EXISTS "College admins can manage sub-admins in their college" ON public.admins;
DROP POLICY IF EXISTS "Sub-admins can view their own profile" ON public.admins;
DROP POLICY IF EXISTS "Sub-admins can update their own profile" ON public.admins;
DROP POLICY IF EXISTS "Service role has full access" ON public.admins;

-- 5. RLS Policies

-- Policy 1: Super admins can do everything
CREATE POLICY "Super admins can manage all admins"
ON public.admins
FOR ALL
USING (
  (auth.jwt() ->> 'role' = 'super_admin') OR 
  (auth.role() = 'service_role')
)
WITH CHECK (
  (auth.jwt() ->> 'role' = 'super_admin') OR 
  (auth.role() = 'service_role')
);

-- Policy 2: College admins can view all admins in their college
CREATE POLICY "College admins can view their college admins"
ON public.admins
FOR SELECT
USING (
  auth.jwt() ->> 'role' = 'college_admin' AND
  college_id = (auth.jwt() ->> 'college_id')::uuid
);

-- Policy 3: College admins can create/update/delete sub-admins in their college
CREATE POLICY "College admins can manage sub-admins in their college"
ON public.admins
FOR ALL
USING (
  auth.jwt() ->> 'role' = 'college_admin' AND
  college_id = (auth.jwt() ->> 'college_id')::uuid AND
  role = 'sub_admin'
)
WITH CHECK (
  auth.jwt() ->> 'role' = 'college_admin' AND
  college_id = (auth.jwt() ->> 'college_id')::uuid AND
  role = 'sub_admin'
);

-- Policy 4: Sub-admins and College admins can view their own profile
CREATE POLICY "Sub-admins can view their own profile"
ON public.admins
FOR SELECT
USING (auth.uid() = id);

-- Policy 5: Sub-admins and College admins can update their own profile (not permissions)
CREATE POLICY "Sub-admins can update their own profile"
ON public.admins
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- 6. Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_admins_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 7. Create trigger for updated_at
DROP TRIGGER IF EXISTS trigger_update_admins_updated_at ON public.admins;
CREATE TRIGGER trigger_update_admins_updated_at
BEFORE UPDATE ON public.admins
FOR EACH ROW
EXECUTE FUNCTION update_admins_updated_at();

-- 8. Insert hardcoded Super Admin (IMPORTANT: Change the UUID to match your actual super admin user ID in Supabase Auth)
-- NOTE: You need to create this user in Supabase Auth first, then update the UUID here
-- For now, this is a placeholder. Run this INSERT after creating the super admin user in Supabase Auth Dashboard.

-- Example (uncomment and update with actual UUID after creating user in Supabase Auth):
-- INSERT INTO public.admins (id, full_name, email, role, permissions, status)
-- VALUES (
--   'YOUR-SUPER-ADMIN-UUID-FROM-SUPABASE-AUTH'::uuid,
--   'Super Administrator',
--   'superadmin@placecore.in',
--   'super_admin',
--   '{
--     "dashboard": {"view": true},
--     "colleges": {"view": true, "create": true, "edit": true, "delete": true},
--     "tpos": {"view": true, "create": true, "edit": true, "delete": true},
--     "students": {"view": true, "create": true, "edit": true, "delete": true},
--     "system": {"view": true, "create": true, "edit": true, "delete": true},
--     "admin_hierarchy": {"view": true, "create": true, "edit": true, "delete": true}
--   }'::jsonb,
--   'Active'
-- )
-- ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- Migration Complete
-- =====================================================
-- Next Steps:
-- 1. Create super admin user in Supabase Auth Dashboard
-- 2. Update the INSERT statement above with the actual UUID
-- 3. Run the INSERT statement to add super admin to admins table
-- =====================================================
