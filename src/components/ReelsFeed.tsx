import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Clapperboard, Plus, Upload, X, Share2, Loader2, MessageCircle } from "lucide-react";
import { Button } from "./ui/button";
import { TopBar } from "./TopBar";
import { useAuth } from "@/lib/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { createContribution, uploadContributionMedia, useContributions, type Contribution } from "@/lib/contributions";
import { reelStories, reelVideo } from "@/lib/reels";
import { setContributionVerified } from "@/lib/contributions";
import { useIsAdmin } from "@/lib/social";
import { VerifiedBadge } from "./VerifiedBadge";
import { BadgeCheck } from "lucide-react";

function Reel({ item, canVerify }: { item: Contribution; canVerify: boolean }) {
  const [verified, setVerified] = useState(Boolean(item.verified));
  const toggleVerify = async () => {
    try { await setContributionVerified(item.id, !verified); setVerified(!verified); }
    catch { setNotice("Verification could not be changed. Please try again."); }
  };
  const video = useRef<HTMLVideoElement>(null);
  const [author, setAuthor] = useState("Community member");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    supabase.from("profiles").select("display_name,handle").eq("user_id", item.user_id).maybeSingle().then(({ data }) => setAuthor(data?.display_name || data?.handle || "Community member"));
    const element = video.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void element.play().catch(() => {});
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
    } catch (e) { if (!(e instanceof DOMException && e.name === "AbortError")) setNotice("Unable to share this story. Please try again."); }
  };
  return <article className="reel-slide relative snap-start bg-background mx-auto w-full max-w-xl overflow-hidden">
    <video ref={video} src={reelVideo(item)} controls playsInline muted loop preload="metadata" className="w-full h-[70%] object-contain" aria-label={item.title} />
    <div className="px-5 pt-4 pb-3">
      <p className="text-xs text-primary">{author}{item.location_name ? ` · ${item.location_name}` : ""}</p>
      <h2 className="text-2xl mt-1 break-words flex items-center gap-2">{item.title}{verified && <VerifiedBadge />}</h2>
      <p className="text-sm text-muted-foreground line-clamp-2 mt-2 break-words">{item.testimony}</p>
      <div className="flex items-center gap-2 mt-3">
        <Button asChild variant="outline" size="sm"><Link to="/story/$id" params={{ id: item.id }}><MessageCircle /> Full story</Link></Button>
        <Button variant="ghost" size="icon" onClick={share} title="Share story" aria-label="Share story"><Share2 /></Button>
        {canVerify && <Button variant="ghost" size="sm" onClick={() => void toggleVerify()}><BadgeCheck /> {verified ? "Remove verification" : "Verify"}</Button>}
        <span role="status" className="text-xs text-muted-foreground">{notice}</span>
      </div>
    </div>
  </article>;
}

export function ReelsFeed() {
  const { items, loading, error, refresh } = useContributions();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [title, setTitle] = useState("");
  const [testimony, setTestimony] = useState("");
  const [location, setLocation] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const stories = reelStories(items);
  const canVerify = useIsAdmin();
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const start = () => { if (!user) { void navigate({ to: "/auth" }); return; } void navigate({ to: "/studio" }); };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !file || !title.trim() || busy) return;
    setBusy(true); setUploadError("");
    try {
      const url = await uploadContributionMedia(user.id, file);
      await createContribution({ user_id: user.id, title: title.trim(), category: "Survivor Story", testimony: testimony.trim(), location_name: location.trim() || undefined, media_urls: [url] });
      await refresh(); setOpen(false); setFile(null); setTitle(""); setTestimony(""); setLocation("");
    } catch (e) { setUploadError(e instanceof Error ? e.message : "Your story could not be shared. Please try again."); }
    finally { setBusy(false); }
  };
  return <div className="h-dvh flex flex-col pb-[60px]">
    <TopBar />
    <div className="flex items-center justify-between px-5 py-3 border-b border-border shrink-0">
      <h1 className="text-2xl">Reels</h1><Button onClick={start} size="sm"><Plus /> Share your story</Button>
    </div>
    <main className="flex-1 min-h-0 overflow-y-auto snap-y snap-mandatory no-scrollbar">
      {loading ? <p role="status" className="p-8 text-center text-muted-foreground">Loading stories…</p> : error ? <div className="p-8 text-center"><p role="alert" className="text-destructive">{error}</p><Button onClick={() => void refresh()} className="mt-4" variant="outline">Try again</Button></div> : stories.length ? stories.map(item => <Reel key={item.id} item={item} canVerify={canVerify} />) : <div className="h-full flex flex-col items-center justify-center px-6 text-center gap-4">
        <Clapperboard size={44} strokeWidth={1} className="text-primary" /><h2 className="text-3xl">Stories yet to be told</h2><p className="text-sm text-muted-foreground">No video stories have been shared yet.</p><Button onClick={start}><Plus /> Share the first story</Button>
      </div>}
    </main>
    {open && <div className="fixed inset-0 z-[1000] bg-background/90 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="share-title">
      <form onSubmit={submit} className="w-full max-w-md max-h-[90dvh] overflow-auto bg-card border border-border rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between"><h2 id="share-title" className="text-2xl">Share your story</h2><Button variant="ghost" size="icon" type="button" disabled={busy} onClick={() => setOpen(false)} aria-label="Close story upload"><X /></Button></div>
        {preview && <video src={preview} controls playsInline className="w-full max-h-56 bg-background" />}
        <Button type="button" variant="outline" className="w-full" onClick={() => input.current?.click()}><Upload /> {file ? file.name : "Choose a video"}</Button>
        <input ref={input} type="file" accept="video/mp4,video/webm,video/quicktime,video/x-m4v" className="hidden" onChange={e => setFile(e.target.files?.[0] ?? null)} />
        <label className="block text-sm">Story title<input required maxLength={120} value={title} onChange={e => setTitle(e.target.value)} className="mt-1 w-full bg-input border border-border rounded-md p-2" /></label>
        <label className="block text-sm">Your testimony<textarea required maxLength={2000} rows={4} value={testimony} onChange={e => setTestimony(e.target.value)} className="mt-1 w-full bg-input border border-border rounded-md p-2" /></label>
        <label className="block text-sm">Place (optional)<input maxLength={120} value={location} onChange={e => setLocation(e.target.value)} className="mt-1 w-full bg-input border border-border rounded-md p-2" /></label>
        {uploadError && <p role="alert" className="text-sm text-destructive">{uploadError}</p>}
        <Button type="submit" disabled={!file || busy} className="w-full">{busy ? <Loader2 className="animate-spin" /> : <Upload />}{busy ? "Sharing…" : "Share story"}</Button>
      </form>
    </div>}
  </div>;
}