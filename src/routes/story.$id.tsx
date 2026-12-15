import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, MapPin, Calendar, Users, Heart, Flame, Send, FileText } from "lucide-react";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { mediaFileName, mediaKind } from "@/lib/media";
import { TopBar } from "@/components/TopBar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import type { Contribution } from "@/lib/contributions";

export const Route = createFileRoute("/story/$id")({
  head: () => ({
    meta: [
      { title: "Story — Mudaheranwa" },
      { name: "description", content: "Read the full memorial story and community reflections." },
      { property: "og:title", content: "Story — Mudaheranwa" },
      { property: "og:description", content: "Read a memorial testimony and its community reflections." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StoryDetail,
});

interface CommentRow { id: string; body: string; created_at: string; user_id: string; }
interface ProfileLite { user_id: string; display_name: string | null; handle: string | null; avatar_url: string | null; }

function StoryDetail() {
  const { id } = useParams({ from: "/story/$id" });
  const { user } = useAuth();
  const [story, setStory] = useState<Contribution | null>(null);
  const [author, setAuthor] = useState<ProfileLite | null>(null);
  const [related, setRelated] = useState<Contribution[]>([]);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [commentProfiles, setCommentProfiles] = useState<Record<string, ProfileLite>>({});
  const [candles, setCandles] = useState(0);
  const [hasCandle, setHasCandle] = useState(false);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data: s } = await supabase.from("contributions").select("*").eq("id", id).maybeSingle();
    setStory(s as Contribution | null);
    if (s) {
      const [{ data: prof }, { data: rel }, { data: cmts }, { data: rxns }] = await Promise.all([
        supabase.from("profiles").select("user_id,display_name,handle,avatar_url").eq("user_id", s.user_id).maybeSingle(),
        s.location_name
          ? supabase.from("contributions").select("*").eq("location_name", s.location_name).neq("id", id).limit(6)
          : supabase.from("contributions").select("*").eq("category", s.category).neq("id", id).limit(6),
        supabase.from("comments").select("*").eq("contribution_id", id).order("created_at", { ascending: true }),
        supabase.from("reactions").select("user_id").eq("contribution_id", id),
      ]);
      setAuthor(prof as ProfileLite | null);
      setRelated((rel ?? []) as Contribution[]);
      setComments((cmts ?? []) as CommentRow[]);
      setCandles(rxns?.length ?? 0);
      setHasCandle(!!user && !!rxns?.find((r) => r.user_id === user.id));

      const ids = Array.from(new Set((cmts ?? []).map((c) => c.user_id)));
      if (ids.length) {
        const { data: profs } = await supabase.from("profiles").select("user_id,display_name,handle,avatar_url").in("user_id", ids);
        const map: Record<string, ProfileLite> = {};
        profs?.forEach((p) => (map[p.user_id] = p as ProfileLite));
        setCommentProfiles(map);
      }
    }
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id, user?.id]);

  const toggleCandle = async () => {
    if (!user) return;
    if (hasCandle) {
      await supabase.from("reactions").delete().eq("contribution_id", id).eq("user_id", user.id);
      setCandles((c) => c - 1); setHasCandle(false);
    } else {
      await supabase.from("reactions").insert({ contribution_id: id, user_id: user.id, type: "candle" });
      setCandles((c) => c + 1); setHasCandle(true);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !draft.trim()) return;
    await supabase.from("comments").insert({ contribution_id: id, user_id: user.id, body: draft.trim() });
    setDraft("");
    load();
  };

  if (loading) return <div className="min-h-dvh"><TopBar /><p className="p-8 text-sm text-muted-foreground">Loading story…</p></div>;
  if (!story) return (
    <div className="min-h-dvh"><TopBar />
      <div className="p-8 text-center">
        <p className="text-sm text-muted-foreground mb-3">Story not found.</p>
        <Link to="/map" className="btn-gold px-4 py-2 text-xs">Back to map</Link>
      </div>
    </div>
  );

  const media = [...(story.media_urls ?? []), ...(story.audio_url ? [story.audio_url] : [])];
  const photos = media.filter((url) => mediaKind(url) === "image");
  const videos = media.filter((url) => mediaKind(url) === "video");
  const audio = media.filter((url) => mediaKind(url) === "audio");
  const documents = media.filter((url) => mediaKind(url) === "document");
  const authorName = author?.display_name || author?.handle || "Anonymous";

  return (
    <div className="min-h-dvh pb-24">
      <TopBar title="Story" />
      <div className="px-4 pt-3">
        <Link to="/map" className="inline-flex items-center gap-1 text-xs text-muted-foreground mb-3">
          <ArrowLeft size={14} /> Back to map
        </Link>

        <article className="story-card p-5">
          <span className="text-[10px] uppercase tracking-[0.2em] text-primary">{story.category}</span>
          <h1 className="font-display text-3xl mt-1 leading-tight flex flex-wrap items-center gap-2">{story.title}{story.verified && <VerifiedBadge />}</h1>

          <div className="mt-3 flex items-center gap-3">
            {author?.avatar_url
              ? <img src={author.avatar_url} alt="" className="w-9 h-9 rounded-full object-cover" />
              : <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm">{authorName[0]}</div>}
            <div className="min-w-0">
              <p className="text-sm font-medium">{authorName}</p>
              <p className="text-[11px] text-muted-foreground">{new Date(story.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5 text-[10px] text-muted-foreground">
            {story.location_name && <span className="px-2 py-0.5 rounded-full border border-border flex items-center gap-1"><MapPin size={10} />{story.location_name}</span>}
            {story.year && <span className="px-2 py-0.5 rounded-full border border-border flex items-center gap-1"><Calendar size={10} />{story.year}</span>}
            {story.victim_count != null && <span className="px-2 py-0.5 rounded-full border border-border flex items-center gap-1"><Users size={10} />{story.victim_count.toLocaleString()}</span>}
            {story.lat != null && story.lng != null && <span className="px-2 py-0.5 rounded-full border border-border">{story.lat.toFixed(3)}, {story.lng.toFixed(3)}</span>}
          </div>

          {photos.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {photos.map((url) => <img key={url} src={url} alt={`Attachment for ${story.title}`} loading="lazy" className="rounded-xl object-cover aspect-square" />)}
            </div>
          )}
          {videos.map((url) => <video key={url} src={url} controls playsInline preload="metadata" className="w-full max-h-[60dvh] mt-5" />)}
          {audio.map((url) => <audio key={url} src={url} controls preload="none" className="mt-4 w-full" />)}
          {documents.length > 0 && <div className="mt-4 space-y-2">{documents.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-border p-3 text-sm text-primary hover:bg-card"><FileText size={16} /><span className="truncate">{mediaFileName(url)}</span></a>)}</div>}
          {story.testimony && <p className="mt-5 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground/90 font-display">{story.testimony}</p>}

          <div className="mt-5 flex items-center gap-2">
            <button
              onClick={toggleCandle}
              disabled={!user}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-colors ${hasCandle ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground"}`}
            >
              <Flame size={14} /> {candles} {candles === 1 ? "candle" : "candles"}
            </button>
            {!user && <Link to="/auth" className="text-[11px] text-primary">Sign in to react</Link>}
          </div>
        </article>

        {/* Comments */}
        <section className="mt-6">
          <h2 className="font-display text-xl mb-3 flex items-center gap-2"><Heart size={16} className="text-primary" /> Reflections</h2>
          <ul className="space-y-2">
            {comments.map((c) => {
              const p = commentProfiles[c.user_id];
              return (
                <li key={c.id} className="glass rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[11px]">
                      {(p?.display_name || p?.handle || "?")[0]}
                    </div>
                    <span className="text-xs font-medium">{p?.display_name || p?.handle || "Anonymous"}</span>
                    <span className="text-[10px] text-muted-foreground ml-auto">{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-foreground/90 whitespace-pre-wrap">{c.body}</p>
                </li>
              );
            })}
            {comments.length === 0 && <p className="text-xs text-muted-foreground">Be the first to reflect.</p>}
          </ul>

          {user ? (
            <form onSubmit={submitComment} className="mt-3 flex gap-2">
              <input
                value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500}
                placeholder="Share a reflection…"
                className="flex-1 bg-input text-foreground text-sm px-3 py-2.5 rounded-full border border-border focus:outline-none focus:border-primary"
              />
              <button type="submit" className="btn-gold w-10 h-10 rounded-full flex items-center justify-center" aria-label="Send">
                <Send size={16} />
              </button>
            </form>
          ) : (
            <Link to="/auth" className="block mt-3 text-center text-xs text-primary">Sign in to leave a reflection</Link>
          )}
        </section>

        {related.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-xl mb-3">More from {story.location_name || story.category}</h2>
            <div className="space-y-2">
              {related.map((r) => (
                <Link key={r.id} to="/story/$id" params={{ id: r.id }} className="story-card block p-3">
                  <p className="text-[10px] uppercase tracking-wider text-primary">{r.category}</p>
                  <p className="text-sm font-medium mt-0.5">{r.title}</p>
                  {r.testimony && <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{r.testimony}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
