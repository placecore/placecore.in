BEGIN;

ALTER TABLE public.placement_drives
    ADD COLUMN company_overview text,
    ADD COLUMN jd_keywords text[] NOT NULL DEFAULT '{}',
    ADD COLUMN jd_version integer NOT NULL DEFAULT 1;

ALTER TABLE public.applications
    ADD COLUMN keyword_proficiencies jsonb,
    ADD COLUMN jd_confirmed boolean NOT NULL DEFAULT false,
    ADD COLUMN jd_confirmed_at timestamptz,
    ADD COLUMN jd_version integer;

-- Existing duplicate pairs must be resolved before this migration can commit.
CREATE UNIQUE INDEX applications_student_drive_uidx
    ON public.applications (student_id, drive_id);

CREATE FUNCTION public.update_drive_jd_version()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.jd_version := OLD.jd_version;

    IF ROW(NEW.job_role, NEW.job_description, NEW.jd_keywords, NEW.company_name,
           NEW.company_website, NEW.company_overview, NEW.registration_link)
        IS DISTINCT FROM
       ROW(OLD.job_role, OLD.job_description, OLD.jd_keywords, OLD.company_name,
           OLD.company_website, OLD.company_overview, OLD.registration_link)
    THEN
        NEW.jd_version := OLD.jd_version + 1;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER update_drive_jd_version
    BEFORE UPDATE ON public.placement_drives
    FOR EACH ROW EXECUTE FUNCTION public.update_drive_jd_version();

CREATE FUNCTION public.check_application_jd_version()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    current_version integer;
BEGIN
    -- Hold the drive row until the application transaction commits.
    SELECT drive.jd_version INTO current_version
    FROM public.placement_drives AS drive
    WHERE drive.id = NEW.drive_id
      AND drive.college_id IS NOT DISTINCT FROM NEW.college_id
    FOR SHARE;

    IF current_version IS DISTINCT FROM NEW.jd_version THEN
        RAISE EXCEPTION USING
            ERRCODE = 'JD001',
            MESSAGE = 'Drive requirements changed. Review them before applying.';
    END IF;

    RETURN NEW;
END;
$$;

-- The existing backend can still insert applications during a phased rollout.
CREATE TRIGGER check_application_jd_version
    BEFORE INSERT ON public.applications
    FOR EACH ROW WHEN (NEW.jd_version IS NOT NULL)
    EXECUTE FUNCTION public.check_application_jd_version();

COMMIT;
