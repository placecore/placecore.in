-- 1. Profiles table (IF NOT EXISTS lagaya hai taaki error na aaye)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'student' CHECK (role IN ('superadmin', 'tpo', 'student')),
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. RLS enable karein (Ye command baar-baar run karne se error nahi deti)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Trigger Function (OR REPLACE lagaya hai taaki purana function update ho jaye)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'role', 'student'))
  ON CONFLICT (id) DO NOTHING; -- Agar profile pehle se hai toh skip karein
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Trigger setup
-- Trigger ko dobara banane se pehle purane ko drop karna padta hai
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

UPDATE public.profiles SET role = 'superadmin' WHERE email = 'admin@test.com';