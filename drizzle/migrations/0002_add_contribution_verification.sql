ALTER TABLE public.contributions
  ADD COLUMN IF NOT EXISTS verified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS verified_by uuid,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz;

CREATE OR REPLACE FUNCTION public.guard_contribution_verification()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE is_mod boolean := public.has_role(auth.uid(), 'moderator') OR public.has_role(auth.uid(), 'admin');
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.verified AND NOT is_mod THEN NEW.verified := false; END IF;
    IF NOT NEW.verified THEN NEW.verified_by := NULL; NEW.verified_at := NULL;
    ELSE NEW.verified_by := auth.uid(); NEW.verified_at := now(); END IF;
    RETURN NEW;
  END IF;
  IF NEW.verified IS DISTINCT FROM OLD.verified THEN
    IF NOT is_mod THEN RAISE EXCEPTION 'Only moderators can change verification'; END IF;
    IF NEW.verified THEN NEW.verified_by := auth.uid(); NEW.verified_at := now();
    ELSE NEW.verified_by := NULL; NEW.verified_at := NULL; END IF;
  ELSE
    NEW.verified_by := OLD.verified_by; NEW.verified_at := OLD.verified_at;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS contributions_verification_guard ON public.contributions;
CREATE TRIGGER contributions_verification_guard BEFORE INSERT OR UPDATE ON public.contributions
FOR EACH ROW EXECUTE FUNCTION public.guard_contribution_verification();