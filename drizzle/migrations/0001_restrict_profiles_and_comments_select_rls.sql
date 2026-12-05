-- Replace overly permissive USING (true) SELECT policies on public.comments and public.profiles

CREATE INDEX IF NOT EXISTS idx_comments_contribution_id ON public.comments (contribution_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON public.comments (user_id);

DROP POLICY IF EXISTS "Comments viewable by all" ON public.comments;

CREATE POLICY "Anonymous visitors view comments on approved contributions"
ON public.comments
FOR SELECT
TO anon
USING (
  EXISTS (
    SELECT 1
    FROM public.contributions c
    WHERE c.id = comments.contribution_id
      AND c.status = 'approved'
  )
);

CREATE POLICY "Authenticated users view authorized comments"
ON public.comments
FOR SELECT
TO authenticated
USING (
  (select auth.uid()) = user_id
  OR EXISTS (
    SELECT 1
    FROM public.contributions c
    WHERE c.id = comments.contribution_id
      AND (c.status = 'approved' OR c.user_id = (select auth.uid()))
  )
  OR (select public.has_role((select auth.uid()), 'moderator'::public.app_role))
  OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
);

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

CREATE POLICY "Anonymous visitors view public contributor profiles"
ON public.profiles
FOR SELECT
TO anon
USING (
  EXISTS (
    SELECT 1
    FROM public.contributions c
    WHERE c.user_id = profiles.user_id
      AND c.status = 'approved'
  )
  OR EXISTS (
    SELECT 1
    FROM public.comments cm
    JOIN public.contributions c ON c.id = cm.contribution_id
    WHERE cm.user_id = profiles.user_id
      AND c.status = 'approved'
  )
);

CREATE POLICY "Authenticated users view own and public contributor profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  (select auth.uid()) = user_id
  OR EXISTS (
    SELECT 1
    FROM public.contributions c
    WHERE c.user_id = profiles.user_id
      AND c.status = 'approved'
  )
  OR EXISTS (
    SELECT 1
    FROM public.comments cm
    JOIN public.contributions c ON c.id = cm.contribution_id
    WHERE cm.user_id = profiles.user_id
      AND c.status = 'approved'
  )
  OR (select public.has_role((select auth.uid()), 'moderator'::public.app_role))
  OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
);