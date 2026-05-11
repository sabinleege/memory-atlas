import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, Check, X } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/lib/social";
import { useAuth } from "@/lib/use-auth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Moderation — Mudaheranwa" },
      { name: "description", content: "Review and verify community contributions and reports." },
    ],
  }),
  component: AdminPage,
});

interface PendingItem {
  id: string; title: string; testimony: string | null;
  category: string; status: string; created_at: string; user_id: string;
}

function AdminPage() {
  const { user, loading } = useAuth();
  const isAdmin = useIsAdmin();
  const [pending, setPending] = useState<PendingItem[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const { data } = await supabase.from("contributions")
      .select("id,title,testimony,category,status,created_at,user_id")
      .in("status", ["pending", "approved", "rejected"])
      .order("created_at", { ascending: false }).limit(50);
    setPending((data ?? []) as PendingItem[]);
  };

  useEffect(() => { if (isAdmin) refresh(); }, [isAdmin]);

  const setStatus = async (id: string, status: "approved" | "rejected") => {
    setBusy(true);
    await supabase.from("contributions").update({ status }).eq("id", id);
    await refresh();
    setBusy(false);
  };

  if (loading) return <div className="min-h-dvh flex items-center justify-center text-muted-foreground text-sm">Loading…</div>;
  if (!user) return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-3 px-6 text-center">
      <Shield size={28} className="text-primary" />
      <p className="text-sm text-foreground">Sign in to access moderation.</p>
      <Link to="/auth" className="btn-gold px-4 py-2 text-xs">Sign in</Link>
    </div>
  );
  if (!isAdmin) return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-3 px-6 text-center">
      <Shield size={28} className="text-muted-foreground" />
      <p className="text-sm text-foreground">Moderator access required.</p>
      <p className="text-[11px] text-muted-foreground max-w-xs">Ask an admin to grant your account a moderator role.</p>
    </div>
  );

  return (
    <div className="min-h-dvh pb-24">
      <TopBar title="Moderation" />
      <div className="px-5 pt-4">
        <h1 className="font-display text-2xl gold-text mb-1">Review queue</h1>
        <p className="text-xs text-muted-foreground mb-4">Approve or reject community contributions.</p>

        <div className="space-y-3">
          {pending.length === 0 && <p className="text-xs text-muted-foreground">Nothing here.</p>}
          {pending.map((c) => (
            <div key={c.id} className="glass rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-primary">{c.category}</p>
                  <h3 className="text-sm font-semibold text-foreground truncate">{c.title}</h3>
                  {c.testimony && <p className="text-xs text-muted-foreground mt-1 line-clamp-3">{c.testimony}</p>}
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                  c.status === "approved" ? "border-green-700/40 text-green-400" :
                  c.status === "rejected" ? "border-destructive/40 text-destructive" :
                  "border-primary/40 text-primary"
                }`}>{c.status}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <button disabled={busy} onClick={() => setStatus(c.id, "approved")}
                  className="flex-1 flex items-center justify-center gap-1 text-xs py-2 rounded-lg bg-green-700/20 border border-green-700/40 text-green-400">
                  <Check size={13} /> Approve
                </button>
                <button disabled={busy} onClick={() => setStatus(c.id, "rejected")}
                  className="flex-1 flex items-center justify-center gap-1 text-xs py-2 rounded-lg bg-destructive/20 border border-destructive/40 text-destructive">
                  <X size={13} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
