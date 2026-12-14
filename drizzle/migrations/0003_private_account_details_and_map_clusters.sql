CREATE TABLE public.account_details (
  user_id uuid PRIMARY KEY,
  phone text,
  connection_to_genocide text,
  age integer,
  current_location text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT account_details_age_range CHECK (age IS NULL OR (age BETWEEN 0 AND 120)),
  CONSTRAINT account_details_phone_length CHECK (phone IS NULL OR char_length(phone) <= 30),
  CONSTRAINT account_details_connection_length CHECK (connection_to_genocide IS NULL OR char_length(connection_to_genocide) <= 100),
  CONSTRAINT account_details_location_length CHECK (current_location IS NULL OR char_length(current_location) <= 160)
);
GRANT SELECT, INSERT, UPDATE ON public.account_details TO authenticated;
GRANT ALL ON public.account_details TO service_role;
ALTER TABLE public.account_details ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and authorised moderators view account details"
ON public.account_details FOR SELECT TO authenticated
USING (
  user_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'moderator'))
  OR (select public.has_role((select auth.uid()), 'admin'))
);
CREATE POLICY "Users create own account details"
ON public.account_details FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users update own account details"
ON public.account_details FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));
CREATE TRIGGER trg_account_details_updated_at
BEFORE UPDATE ON public.account_details
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, handle)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    'user_' || substr(NEW.id::text, 1, 8)
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  INSERT INTO public.account_details (
    user_id, phone, connection_to_genocide, age, current_location
  ) VALUES (
    NEW.id,
    NULLIF(btrim(NEW.raw_user_meta_data->>'phone'), ''),
    NULLIF(btrim(NEW.raw_user_meta_data->>'connection_to_genocide'), ''),
    CASE
      WHEN COALESCE(NEW.raw_user_meta_data->>'age', '') ~ '^[0-9]{1,3}$'
      THEN (NEW.raw_user_meta_data->>'age')::integer
      ELSE NULL
    END,
    NULLIF(btrim(NEW.raw_user_meta_data->>'current_location'), '')
  );
  RETURN NEW;
END;
$function$;

CREATE INDEX IF NOT EXISTS contributions_map_coordinates_idx
ON public.contributions (lat, lng)
INCLUDE (status, user_id)
WHERE lat IS NOT NULL AND lng IS NOT NULL;

CREATE OR REPLACE FUNCTION public.get_map_memory_clusters(
  west double precision,
  east double precision,
  south double precision,
  north double precision,
  zoom integer
)
RETURNS TABLE (
  cluster_key text,
  contribution_id uuid,
  title text,
  category text,
  lat double precision,
  lng double precision,
  item_count integer,
  verified boolean,
  has_media boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
WITH settings AS (
  SELECT GREATEST(0.0001, 180.0 / power(2, LEAST(GREATEST(zoom, 0), 22))) AS cell
),
visible AS (
  SELECT c.id, c.title, c.category, c.lat, c.lng, c.verified, c.media_urls, c.audio_url, c.created_at
  FROM public.contributions c
  WHERE c.lat IS NOT NULL
    AND c.lng IS NOT NULL
    AND c.lat BETWEEN GREATEST(south, -90) AND LEAST(north, 90)
    AND c.lng BETWEEN GREATEST(west, -180) AND LEAST(east, 180)
    AND (
      c.status = 'approved'
      OR c.user_id = (select auth.uid())
      OR (select public.has_role((select auth.uid()), 'moderator'))
      OR (select public.has_role((select auth.uid()), 'admin'))
    )
)
SELECT
  (floor(v.lng / s.cell)::bigint)::text || ':' || (floor(v.lat / s.cell)::bigint)::text AS cluster_key,
  CASE WHEN count(*) = 1 THEN (array_agg(v.id))[1] END AS contribution_id,
  CASE WHEN count(*) = 1 THEN (array_agg(v.title ORDER BY v.created_at DESC))[1] END AS title,
  CASE WHEN count(*) = 1 THEN (array_agg(v.category ORDER BY v.created_at DESC))[1] END AS category,
  avg(v.lat) AS lat,
  avg(v.lng) AS lng,
  count(*)::integer AS item_count,
  bool_or(v.verified) AS verified,
  bool_or(COALESCE(array_length(v.media_urls, 1), 0) > 0 OR v.audio_url IS NOT NULL) AS has_media
FROM visible v
CROSS JOIN settings s
GROUP BY floor(v.lng / s.cell), floor(v.lat / s.cell), s.cell;
$function$;
REVOKE ALL ON FUNCTION public.get_map_memory_clusters(double precision, double precision, double precision, double precision, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_map_memory_clusters(double precision, double precision, double precision, double precision, integer) TO anon, authenticated, service_role;