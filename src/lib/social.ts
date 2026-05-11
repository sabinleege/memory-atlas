import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useReactions(contributionId: string | null) {
  const [count, setCount] = useState(0);
  const [reacted, setReacted] = useState(false);

  const refresh = useCallback(async () => {
    if (!contributionId) return;
    const { count: c } = await supabase.from("reactions")
      .select("*", { count: "exact", head: true })
      .eq("contribution_id", contributionId);
    setCount(c ?? 0);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from("reactions")
        .select("id").eq("contribution_id", contributionId).eq("user_id", user.id).maybeSingle();
      setReacted(!!data);
    }
  }, [contributionId]);

  useEffect(() => { refresh(); }, [refresh]);

  const toggle = async () => {
    if (!contributionId) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    if (reacted) {
      await supabase.from("reactions").delete().eq("contribution_id", contributionId).eq("user_id", user.id);
    } else {
      await supabase.from("reactions").insert({ contribution_id: contributionId, user_id: user.id, type: "candle" });
    }
    await refresh();
    return true;
  };

  return { count, reacted, toggle };
}

export function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setIsAdmin(false); return; }
      const { data } = await supabase.from("user_roles")
        .select("role").eq("user_id", user.id);
      setIsAdmin(!!data?.some((r) => r.role === "admin" || r.role === "moderator"));
    };
    check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => check());
    return () => subscription.unsubscribe();
  }, []);
  return isAdmin;
}
