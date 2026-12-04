ALTER POLICY "Approved contributions viewable by all" ON public.contributions TO authenticated;
CREATE POLICY "Anonymous visitors view approved contributions" ON public.contributions FOR SELECT TO anon USING (status = 'approved');
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;