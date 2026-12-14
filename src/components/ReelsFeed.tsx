import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Clapperboard, Plus, Share2, MessageCircle, BadgeCheck } from "lucide-react";
import { Button } from "./ui/button";
import { TopBar } from "./TopBar";
import { useAuth } from "@/lib/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { setContributionVerified, useContributions, type Contribution } from "@/lib/contributions";
import { reelStories, reelVideo } from "@/lib/reels";
import { useIsAdmin } from "@/lib/social";
import { VerifiedBadge } from "./VerifiedBadge";

function Reel({ item, canVerify }: { item: Contribution; canVerify: boolean }) {
  const [verified, setVerified] = useState(Boolean(item.verified));
  const [expanded, setExpanded] = useState(false);
  const [author, setAuthor] = useState("Community member");
  const [notice, setNotice] = useState("");
  const video = useRef<HTMLVideoElement>(null);

  const toggleVerify = async () => {
    try { await setContributionVerified(item.id, !verified); setVerified(!verified); }
    catch { setNotice("Verification could not be changed. Please try again."); }
  };

  useEffect(() => {
    void supabase.from("profiles").select("display_name,handle").eq("user_id", item.user_id).maybeSingle().then(({ data }) => setAuthor(data?.display_name || data?.handle || "Community member"));
    const element = video.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void element.play().catch(() => undefined);
      else element.pause();
    }, { threshold: 0.6 });
    observer.observe(element);
    return () => { observer.disconnect(); element.pause(); };
  }, [item.user_id]);

  const share = async () => {
    const url = `${window.location.origin}/story/${item.id}`;
    try {
      if (navigator.share) await navigator.share({ title: item.title, text: item.testimony || item.title, url });
      else { await navigator.clipboard.writeText(url); setNotice("Story link copied"); }
    } catch (caught) { if (!(caught instanceof DOMException && caught.name === "AbortError")) setNotice("Unable to share this story. Please try again."); }
  };

  return <article className="reel-slide relative mx-auto flex w-full max-w-xl snap-start flex-col overflow-hidden bg-background">
    <video ref={video} src={reelVideo(item) ?? undefined} controls playsInline muted loop preload="metadata" className="h-[58%] w-full shrink-0 object-contain" aria-label={item.title} />
    <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3 pt-4">
      <p className="text-xs text-primary">{author}{item.location_name ? ` · ${item.location_name}` : ""}</p>
      <h2 className="mt-1 flex break-words text-2xl"><span>{item.title}</span>{verified && <VerifiedBadge />}</h2>
      {item.testimony && <div className="mt-2"><p className={`whitespace-pre-wrap break-words text-sm text-muted-foreground ${expanded ? "" : "line-clamp-2"}`}>{item.testimony}</p>{item.testimony.length > 110 && <button type="button" onClick={() => setExpanded((value) => !value)} className="mt-1 text-xs font-medium text-primary">{expanded ? "Show less" : "More"}</button>}</div>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button asChild variant="outline" size="sm"><Link to="/story/$id" params={{ id: item.id }}><MessageCircle /> Full story</Link></Button>
        <Button variant="ghost" size="icon" onClick={() => void share()} title="Share story" aria-label="Share story"><Share2 /></Button>
        {canVerify && <Button variant="ghost" size="sm" onClick={() => void toggleVerify()}><BadgeCheck />{verified ? "Remove verification" : "Verify"}</Button>}
        <span role="status" className="text-xs text-muted-foreground">{notice}</span>
      </div>
    </div>
  </article>;
}

export function ReelsFeed() {
  const { items, loading, error, refresh } = useContributions();
  const { user } = useAuth();
  const navigate = useNavigate();
  const stories = reelStories(items);
  const canVerify = useIsAdmin();
  const start = () => { void navigate({ to: user ? "/studio" : "/profile" }); };

  return <div className="flex h-dvh flex-col pb-[60px]">
    <TopBar />
    <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3"><h1 className="text-2xl">Reels</h1><Button onClick={start} size="sm"><Plus /> Share your story</Button></div>
    <main className="no-scrollbar min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto">
      {loading ? <p role="status" className="p-8 text-center text-muted-foreground">Loading stories…</p> : error ? <div className="p-8 text-center"><p role="alert" className="text-destructive">{error}</p><Button onClick={() => void refresh()} className="mt-4" variant="outline">Try again</Button></div> : stories.length ? stories.map((item) => <Reel key={item.id} item={item} canVerify={canVerify} />) : <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center"><Clapperboard size={44} strokeWidth={1} className="text-primary" /><h2 className="text-3xl">Stories yet to be told</h2><p className="text-sm text-muted-foreground">No video stories have been shared yet.</p><Button onClick={start}><Plus /> Share the first story</Button></div>}
    </main>
  </div>;
}
