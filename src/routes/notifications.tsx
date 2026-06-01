import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, MapPin, Heart, MessageCircle, Sparkles } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Mudaheranwa" },
      { name: "description", content: "Recent contributions, reactions, and community updates." },
    ],
  }),
  component: NotificationsPage,
});

interface NotifItem {
  id: string;
  kind: "contribution" | "reaction" | "comment";
  title: string;
  subtitle: string;
  when: string;
  href?: string;
}

function timeAgo(iso: string) {
  const d = (Date.now() - new Date(iso).getTime()) / 1000;
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
  return `${Math.floor(d / 86400)}d ago`;
}

function NotificationsPage() {
  const [items, setItems] = useState<NotifItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: contribs }, { data: reacts }, { data: comms }] = await Promise.all([
        supabase.from("contributions").select("id,title,category,created_at,user_id").order("created_at", { ascending: false }).limit(20),
        supabase.from("reactions").select("id,type,created_at,contribution_id,user_id").order("created_at", { ascending: false }).limit(20),
        supabase.from("comments").select("id,body,created_at,contribution_id,user_id").order("created_at", { ascending: false }).limit(20),
      ]);

      const userIds = new Set<string>();
      contribs?.forEach((c) => userIds.add(c.user_id));
      reacts?.forEach((r) => userIds.add(r.user_id));
      comms?.forEach((c) => userIds.add(c.user_id));

      const { data: profs } = userIds.size
        ? await supabase.from("profiles").select("user_id,display_name,handle").in("user_id", Array.from(userIds))
        : { data: [] as { user_id: string; display_name: string | null; handle: string | null }[] };

      const nameOf = (id: string) => {
        const p = profs?.find((x) => x.user_id === id);
        return p?.display_name || p?.handle || "Someone";
      };

      const all: NotifItem[] = [
        ...(contribs ?? []).map((c) => ({
          id: `c-${c.id}`,
          kind: "contribution" as const,
          title: `${nameOf(c.user_id)} added a memory`,
          subtitle: `"${c.title}" · ${c.category}`,
          when: timeAgo(c.created_at),
          href: `/story/${c.id}`,
        })),
        ...(reacts ?? []).map((r) => ({
          id: `r-${r.id}`,
          kind: "reaction" as const,
          title: `${nameOf(r.user_id)} lit a candle`,
          subtitle: "honored a memory",
          when: timeAgo(r.created_at),
          href: r.contribution_id ? `/story/${r.contribution_id}` : undefined,
        })),
        ...(comms ?? []).map((c) => ({
          id: `m-${c.id}`,
          kind: "comment" as const,
          title: `${nameOf(c.user_id)} reflected`,
          subtitle: c.body.slice(0, 80),
          when: timeAgo(c.created_at),
          href: c.contribution_id ? `/story/${c.contribution_id}` : undefined,
        })),
      ].sort((a, b) => (a.when > b.when ? -1 : 1));

      setItems(all.slice(0, 30));
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-dvh pb-24">
      <TopBar title="Notifications" />
      <div className="px-4 pt-4">
        <div className="flex items-center gap-2 mb-4">
          <Bell size={18} className="text-primary" />
          <h2 className="font-display text-2xl">Recent activity</h2>
        </div>

        {loading && <p className="text-xs text-muted-foreground">Loading…</p>}
        {!loading && items.length === 0 && (
          <div className="glass rounded-2xl p-6 text-center">
            <Sparkles className="mx-auto text-primary mb-2" />
            <p className="text-sm">No notifications yet. As contributions and reactions arrive, you'll see them here.</p>
          </div>
        )}

        <ul className="space-y-2">
          {items.map((n) => {
            const Icon = n.kind === "contribution" ? MapPin : n.kind === "reaction" ? Heart : MessageCircle;
            const Inner = (
              <div className="glass rounded-xl px-3 py-2.5 flex items-start gap-3 hover:border-primary transition-colors">
                <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Icon size={16} className="text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-foreground truncate">{n.title}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{n.subtitle}</p>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">{n.when}</span>
              </div>
            );
            return (
              <li key={n.id}>
                {n.href ? <Link to={n.href as never}>{Inner}</Link> : Inner}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
