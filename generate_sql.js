const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'backend', 'docs', 'database');
fs.mkdirSync(dir, { recursive: true });

const files = {
    'applications.sql': `CREATE TABLE applications (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    drive_id uuid,
    student_id uuid,
    college_id uuid,
    status text DEFAULT 'PENDING'::text,
    applied_at timestamp with time zone DEFAULT now()
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "TPOs can view applicants of their college" ON applications
FOR SELECT USING (((auth.jwt() ->> 'college_id'::text) = (college_id)::text));`,

    'colleges.sql': `CREATE TABLE colleges (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    college_name text NOT NULL,
    college_code text NOT NULL,
    city text NOT NULL,
    state text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert" ON colleges FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Allow public select" ON colleges FOR SELECT USING (TRUE);
CREATE POLICY "Superadmin insert" ON colleges FOR INSERT WITH CHECK (((auth.jwt() ->> 'role'::text) = 'superadmin'::text));
CREATE POLICY "Superadmin delete" ON colleges FOR DELETE USING ((auth.uid() IN (SELECT profiles.id FROM profiles)));`,

    'notices.sql': `CREATE TABLE notices (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title text NOT NULL,
    content text NOT NULL,
    is_pinned boolean DEFAULT FALSE,
    college_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    created_by uuid,
    updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view notices of their college" ON notices FOR SELECT USING (((auth.jwt() ->> 'college_id'::text) = (college_id)::text));
CREATE POLICY "TPOs can insert notices for their college" ON notices FOR INSERT WITH CHECK (((auth.jwt() ->> 'college_id'::text) = (college_id)::text));
CREATE POLICY "TPOs can update notices of their college" ON notices FOR UPDATE USING (((auth.jwt() ->> 'college_id'::text) = (college_id)::text)) WITH CHECK (((auth.jwt() ->> 'college_id'::text) = (college_id)::text));
CREATE POLICY "TPOs can delete notices of their college" ON notices FOR DELETE USING (((auth.jwt() ->> 'college_id'::text) = (college_id)::text));
CREATE POLICY "notices_select_policy" ON notices FOR SELECT USING ((college_id IN (SELECT tpos.college_id FROM tpos)));
CREATE POLICY "notices_insert_policy" ON notices FOR INSERT WITH CHECK ((EXISTS (SELECT 1)));
CREATE POLICY "notices_update_policy" ON notices FOR UPDATE USING ((EXISTS (SELECT 1)));
CREATE POLICY "notices_delete_policy" ON notices FOR DELETE USING ((EXISTS (SELECT 1)));`,

    'placement_drives.sql': `CREATE TABLE placement_drives (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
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

ALTER TABLE placement_drives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to view drives" ON placement_drives FOR SELECT USING (TRUE);
CREATE POLICY "Allow TPOs to manage drives" ON placement_drives FOR ALL USING (((SELECT profiles.role FROM profiles)) = 'TPO'::text);`,

    'profiles.sql': `CREATE TABLE profiles (
    id uuid NOT NULL PRIMARY KEY,
    email text,
    role text,
    full_name text,
    created_at timestamp with time zone DEFAULT now(),
    password character varying
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON profiles FOR SELECT USING (TRUE);`,

    'students.sql': `CREATE TABLE students (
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
    differently_abled boolean DEFAULT FALSE,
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

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow students and TPOs to view" ON students FOR SELECT USING (((auth.uid() = id) OR ((SELECT profiles.role FROM profiles) = 'TPO'::text)));
CREATE POLICY "Allow student and TPO to update" ON students FOR UPDATE USING (((auth.uid() = id) OR ((SELECT profiles.role FROM profiles) = 'TPO'::text)));
CREATE POLICY "Allow TPOs to insert students" ON students FOR INSERT WITH CHECK (((SELECT profiles.role FROM profiles) = 'TPO'::text));
CREATE POLICY "Allow TPOs to delete students" ON students FOR DELETE USING (((auth.role() = 'service_role'::text) OR ((SELECT profiles.role FROM profiles) = 'TPO'::text)));`,

    'tpos.sql': `CREATE TABLE tpos (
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

ALTER TABLE tpos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow service_role and superadmins" ON tpos FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "TPOs can view their own profile" ON tpos FOR SELECT USING ((auth.uid() = id));
CREATE POLICY "TPOs can update their own profile" ON tpos FOR UPDATE USING ((auth.uid() = id)) WITH CHECK ((auth.uid() = id));
CREATE POLICY "TPOs can select their own profile" ON tpos FOR SELECT USING ((auth.uid() = id));
CREATE POLICY "Allow authenticated read" ON tpos FOR SELECT USING (TRUE);
CREATE POLICY "Superadmin insert TPO" ON tpos FOR INSERT WITH CHECK ((((auth.jwt() ->> 'role'::text) = 'superadmin'::text) OR (auth.role() = 'service_role'::text)));
CREATE POLICY "Superadmin delete TPO" ON tpos FOR DELETE USING ((((auth.jwt() ->> 'role'::text) = 'superadmin'::text) OR (auth.role() = 'service_role'::text)));
CREATE POLICY "Superadmin update TPO" ON tpos FOR UPDATE USING ((((auth.jwt() ->> 'role'::text) = 'superadmin'::text) OR (auth.role() = 'service_role'::text)));`
};

for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content);
}
console.log('SQL files generated successfully.');
