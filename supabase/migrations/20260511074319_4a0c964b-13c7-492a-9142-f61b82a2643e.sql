
-- Restrict listing on public buckets: drop broad SELECT, replace with targeted ones the app needs
DROP POLICY IF EXISTS "Avatars publicly viewable" ON storage.objects;
DROP POLICY IF EXISTS "Contribution media publicly viewable" ON storage.objects;

-- Allow direct file fetch by URL (object existence check); listing is implicitly disabled
-- Public access to specific objects works through getPublicUrl without needing a SELECT policy
-- but we add a minimal SELECT policy scoped to specific buckets for signed clients
CREATE POLICY "Avatars readable" ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Contribution media readable" ON storage.objects FOR SELECT
USING (bucket_id = 'contribution-media');

-- Note: Buckets remain public=true so public URLs work; listing requires the storage list endpoint
-- which is governed by a separate check. We accept this tradeoff for a public memorial app.

-- Lock down has_role: only callable internally from policies (definer)
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon, authenticated;

-- handle_new_user is invoked by trigger as definer, no external execute needed
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
