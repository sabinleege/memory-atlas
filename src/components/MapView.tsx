import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { GoogleMemoryMap, type MapPoint, type MapViewport } from "./GoogleMemoryMap";
import { Button } from "./ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, MapPin, Plus, Upload, Calendar, Users, Loader2, ArrowRight, Flame, LocateFixed, FileText, Image as ImageIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { VerifiedBadge } from "./VerifiedBadge";
import { createContribution, uploadContributionMedia, type Contribution } from "@/lib/contributions";
import { mediaFileName, mediaKind } from "@/lib/media";

export type IncidentCategory =
  | "Memorial Site" | "Mass Grave" | "Roadblock" | "Killing Site"
  | "Refugee Point" | "Escape Route" | "Safe House" | "Resistance Area"
  | "Church" | "School" | "Community Center" | "Survivor Story";

const CATEGORIES: IncidentCategory[] = [
  "Memorial Site", "Mass Grave", "Roadblock", "Killing Site",
  "Refugee Point", "Escape Route", "Safe House", "Resistance Area",
  "Church", "School", "Community Center", "Survivor Story",
];

interface MapViewProps {
  fullscreen?: boolean;
  contributeMode?: boolean;
  editable?: boolean;
}

interface ClusterRow {
  cluster_key: string;
  contribution_id: string | null;
  title: string | null;
  category: string | null;
  lat: number;
  lng: number;
  item_count: number;
  verified: boolean;
  has_media: boolean;
}

interface Author {
  display_name: string | null;
  handle: string | null;
  avatar_url: string | null;
}

export function MapView({ fullscreen = true, contributeMode = false, editable = false }: MapViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Contribution[]>([]);
  const [searching, setSearching] = useState(false);
  const [flyCenter, setFlyCenter] = useState<[number, number] | null>(null);
  const [draftLatLng, setDraftLatLng] = useState<[number, number] | null>(null);
  const [showHint, setShowHint] = useState(contributeMode);
  const [clusters, setClusters] = useState<ClusterRow[]>([]);
  const [mapError, setMapError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [locationNotice, setLocationNotice] = useState("");
  const [connectionChecked, setConnectionChecked] = useState(false);
  const [allowMap, setAllowMap] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestViewport = useRef<MapViewport | null>(null);
  const requestNumber = useRef(0);
  const lastZoom = useRef<number | null>(null);

  useEffect(() => { setShowHint(contributeMode); }, [contributeMode]);
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const reducedData = Boolean(connection?.saveData) || ["slow-2g", "2g"].includes(connection?.effectiveType ?? "");
    setAllowMap(!reducedData);
    setConnectionChecked(true);
  }, []);
  useEffect(() => () => { if (debounce.current) clearTimeout(debounce.current); }, []);

  const loadViewport = useCallback(async (viewport: MapViewport) => {
    const request = ++requestNumber.current;
    setUpdating(true);
    const { data, error } = await supabase.rpc("get_map_memory_clusters", {
      west: viewport.west, east: viewport.east, south: viewport.south, north: viewport.north, zoom: viewport.zoom,
    });
    if (request !== requestNumber.current) return;
    setUpdating(false);
    if (error) { setMapError(error.message); return; }
    setMapError("");
    setClusters((data ?? []) as ClusterRow[]);
  }, []);

  const handleViewport = useCallback((viewport: MapViewport) => {
    latestViewport.current = viewport;
    if (lastZoom.current !== null && lastZoom.current !== viewport.zoom) setSelectedId(null);
    lastZoom.current = viewport.zoom;
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => void loadViewport(viewport), 300);
  }, [loadViewport]);

  const points: MapPoint[] = clusters.map((cluster) => ({
    id: cluster.contribution_id ?? cluster.cluster_key,
    lat: cluster.lat,
    lng: cluster.lng,
    title: cluster.title ?? `${cluster.item_count} memories`,
    count: cluster.item_count,
    verified: cluster.verified,
  }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const term = search.trim().replace(/[%(),]/g, " ").slice(0, 80);
    if (!term) { setSearchResults([]); return; }
    setSearching(true);
    const pattern = `%${term}%`;
    const { data, error } = await supabase.from("contributions")
      .select("id,title,category,testimony,year,victim_count,location_name,lat,lng,media_urls,status,created_at,verified,verified_by,verified_at,user_id,audio_url,updated_at")
      .not("lat", "is", null).not("lng", "is", null)
      .or(`title.ilike.${pattern},testimony.ilike.${pattern},location_name.ilike.${pattern}`)
      .order("created_at", { ascending: false }).limit(8);
    setSearching(false);
    if (error) { setMapError(error.message); return; }
    setSearchResults((data ?? []) as Contribution[]);
  };

  const handleMapClick = (latlng: [number, number]) => {
    setSelectedId(null);
    setSearchResults([]);
    if (!editable) return;
    if (!user) { void navigate({ to: "/profile" }); return; }
    setDraftLatLng(latlng);
    setShowHint(false);
  };

  const locate = () => {
    setLocationNotice("");
    if (!navigator.geolocation) { setLocationNotice("Location is not available on this device."); return; }
    navigator.geolocation.getCurrentPosition(
      (position) => setFlyCenter([position.coords.latitude, position.coords.longitude]),
      () => setLocationNotice("Location permission was not granted. You can still explore the map manually."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const submitContribution = async (data: {
    title: string; category: IncidentCategory; description: string; locationName: string;
    year?: string; victims?: number; files: File[];
  }) => {
    if (!user || !draftLatLng) return;
    const mediaUrls: string[] = [];
    for (const file of data.files) mediaUrls.push(await uploadContributionMedia(user.id, file));
    await createContribution({
      user_id: user.id,
      title: data.title,
      category: data.category,
      testimony: data.description || undefined,
      location_name: data.locationName || undefined,
      year: data.year ? Number(data.year) : undefined,
      victim_count: data.victims,
      lat: draftLatLng[0],
      lng: draftLatLng[1],
      media_urls: mediaUrls,
    });
    setDraftLatLng(null);
    if (latestViewport.current) await loadViewport(latestViewport.current);
  };

  return (
    <div className={`relative w-full overflow-hidden ${fullscreen ? "h-full" : "h-[420px] rounded-2xl border border-border"}`}>
      <div className="absolute top-3 left-3 right-3 z-[500] space-y-2 pointer-events-none">
        <div className="flex gap-2">
          <form onSubmit={handleSubmit} className="relative flex-1 pointer-events-auto">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search" value={search} maxLength={80} onChange={(event) => { setSearch(event.target.value); if (!event.target.value) setSearchResults([]); }}
              placeholder="Search memories, places or history"
              className="w-full glass-strong text-foreground text-sm pl-9 pr-9 py-2.5 rounded-full focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground"
            />
            {searching ? <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-primary" /> : search && (
              <button type="button" aria-label="Clear search" onClick={() => { setSearch(""); setSearchResults([]); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"><X size={16} /></button>
            )}
          </form>
          <Button type="button" variant="secondary" size="icon" onClick={locate} aria-label="Find memories near me" title="Find memories near me" className="pointer-events-auto shrink-0 rounded-full"><LocateFixed /></Button>
        </div>
        {(updating || locationNotice || mapError) && <p role="status" className="pointer-events-auto mx-auto w-fit max-w-full rounded-full bg-background/90 px-3 py-1 text-center text-[10px] text-muted-foreground">{mapError || locationNotice || "Updating nearby memories…"}</p>}
        {searchResults.length > 0 && (
          <div className="pointer-events-auto max-h-56 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-xl">
            {searchResults.map((result) => <button key={result.id} type="button" className="w-full rounded-lg px-3 py-2 text-left hover:bg-card" onClick={() => { if (result.lat != null && result.lng != null) setFlyCenter([result.lat, result.lng]); setSelectedId(result.id); setSearchResults([]); }}>
              <span className="block text-sm font-medium">{result.title}</span><span className="text-[10px] text-muted-foreground">{result.location_name || result.category}</span>
            </button>)}
          </div>
        )}
      </div>

      <AnimatePresence>
        {editable && showHint && <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} className="absolute bottom-16 left-3 right-3 z-[500] flex justify-center pointer-events-none">
          <div className="glass-strong gold-glow px-4 py-2 rounded-full text-xs text-foreground flex items-center gap-2"><Plus size={14} className="text-primary" />{user ? "Tap the exact place to add a memory" : "Open Profile to sign in and contribute"}</div>
        </motion.div>}
      </AnimatePresence>

      {!connectionChecked ? <div role="status" className="flex h-full items-center justify-center text-sm text-muted-foreground">Preparing map…</div>
        : allowMap ? <GoogleMemoryMap points={points} center={flyCenter} draft={draftLatLng} onSelect={(id) => { setDraftLatLng(null); setSelectedId(id); }} onClick={handleMapClick} onViewport={handleViewport} />
        : <div className="flex h-full flex-col items-center justify-center gap-3 bg-card px-8 text-center"><MapPin className="text-primary" /><h2 className="text-xl">Reduced-data map</h2><p className="text-sm text-muted-foreground">Your connection asked to use less data. Load the interactive map only when you are ready.</p><Button onClick={() => setAllowMap(true)}>Load interactive map</Button></div>}

      <AnimatePresence>
        {selectedId && <MemoryViewer key={selectedId} id={selectedId} onClose={() => setSelectedId(null)} onSelect={setSelectedId} />}
      </AnimatePresence>
      <AnimatePresence>{draftLatLng && <ContributeModal latlng={draftLatLng} onClose={() => setDraftLatLng(null)} onSubmit={submitContribution} />}</AnimatePresence>
    </div>
  );
}

function MemoryViewer({ id, onClose, onSelect }: { id: string; onClose: () => void; onSelect: (id: string) => void }) {
  const [story, setStory] = useState<Contribution | null>(null);
  const [author, setAuthor] = useState<Author | null>(null);
  const [related, setRelated] = useState<Contribution[]>([]);
  const [candles, setCandles] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setStory(null); setRelated([]); setError("");
    const load = async () => {
      const { data, error: storyError } = await supabase.from("contributions").select("*").eq("id", id).maybeSingle();
      if (!active) return;
      if (storyError || !data) { setError(storyError?.message || "This memory is not available."); return; }
      const item = data as Contribution;
      setStory(item);
      const relatedQuery = item.location_name
        ? supabase.from("contributions").select("*").eq("location_name", item.location_name).neq("id", id).limit(8)
        : supabase.from("contributions").select("*").neq("id", id).gte("lat", (item.lat ?? 0) - 0.02).lte("lat", (item.lat ?? 0) + 0.02).gte("lng", (item.lng ?? 0) - 0.02).lte("lng", (item.lng ?? 0) + 0.02).limit(8);
      const [{ data: profile }, { data: nearby }, { count }] = await Promise.all([
        supabase.from("profiles").select("display_name,handle,avatar_url").eq("user_id", item.user_id).maybeSingle(),
        relatedQuery,
        supabase.from("reactions").select("id", { count: "exact", head: true }).eq("contribution_id", id),
      ]);
      if (!active) return;
      setAuthor(profile as Author | null);
      setRelated((nearby ?? []) as Contribution[]);
      setCandles(count ?? 0);
    };
    void load();
    return () => { active = false; };
  }, [id]);

  const media = [...(story?.media_urls ?? []), ...(story?.audio_url ? [story.audio_url] : [])];
  const photos = media.filter((url) => mediaKind(url) === "image");
  const videos = media.filter((url) => mediaKind(url) === "video");
  const audio = media.filter((url) => mediaKind(url) === "audio");
  const documents = media.filter((url) => mediaKind(url) === "document");

  return <motion.aside initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="absolute bottom-16 left-3 right-3 z-[600] flex h-[min(58dvh,30rem)] flex-col overflow-hidden rounded-2xl border border-primary/20 bg-popover shadow-2xl sm:left-auto sm:w-96" aria-label="Place memory">
    <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border p-4">
      <div><p className="text-[10px] uppercase tracking-[0.18em] text-primary">{story?.category || "Memory"}</p><h2 className="mt-0.5 text-xl leading-tight">{story?.title || "Loading memory…"}</h2></div>
      <Button aria-label="Close memory" variant="ghost" size="icon" onClick={onClose} className="shrink-0"><X /></Button>
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto p-4 text-sm">
      {error ? <p role="alert" className="text-destructive">{error}</p> : !story ? <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin text-primary" /></div> : <>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          {story.verified && <VerifiedBadge />}
          {story.location_name && <span className="inline-flex items-center gap-1"><MapPin size={11} />{story.location_name}</span>}
          {story.year && <span className="inline-flex items-center gap-1"><Calendar size={11} />{story.year}</span>}
          {story.victim_count != null && <span className="inline-flex items-center gap-1"><Users size={11} />{story.victim_count.toLocaleString()}</span>}
          <span className="inline-flex items-center gap-1"><Flame size={11} />{candles}</span>
        </div>
        {photos.length > 0 && <div className="mb-3 grid grid-cols-2 gap-2">{photos.map((url) => <img key={url} src={url} alt={`Memory attachment for ${story.title}`} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />)}</div>}
        {videos.map((url) => <video key={url} src={url} controls playsInline preload="metadata" className="mb-3 max-h-64 w-full rounded-lg bg-background" />)}
        {audio.map((url) => <audio key={url} src={url} controls preload="none" className="mb-3 w-full" />)}
        {documents.length > 0 && <div className="mb-3 space-y-1.5">{documents.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-border p-2.5 text-xs text-primary hover:bg-card"><FileText size={16} className="shrink-0" /><span className="truncate">{mediaFileName(url)}</span><ArrowRight size={12} className="ml-auto shrink-0" /></a>)}</div>}
        {story.testimony && <section><h3 className="mb-1 text-base text-primary">History & testimony</h3><p className="whitespace-pre-wrap break-words leading-relaxed text-foreground/90">{story.testimony}</p></section>}
        <p className="mt-3 text-[11px] text-muted-foreground">Contributed by {author?.display_name || author?.handle || "Community member"}</p>
        <Button asChild size="sm" className="mt-3"><Link to="/story/$id" params={{ id: story.id }}>Open full story & reflections <ArrowRight /></Link></Button>
        {related.length > 0 && <section className="mt-5 border-t border-border pt-4"><h3 className="mb-2 text-base">More from this place</h3><div className="space-y-1">{related.map((item) => <button key={item.id} type="button" onClick={() => onSelect(item.id)} className="w-full rounded-lg px-2 py-2 text-left hover:bg-card"><span className="block text-xs font-medium">{item.title}</span><span className="text-[10px] text-muted-foreground">{item.category}{item.year ? ` · ${item.year}` : ""}</span></button>)}</div></section>}
      </>}
    </div>
  </motion.aside>;
}

function ContributeModal({ latlng, onClose, onSubmit }: {
  latlng: [number, number];
  onClose: () => void;
  onSubmit: (data: { title: string; category: IncidentCategory; description: string; locationName: string; year?: string; victims?: number; files: File[] }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("");
  const [category, setCategory] = useState<IncidentCategory>("Memorial Site");
  const [year, setYear] = useState("");
  const [victims, setVictims] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const chooseFiles = (chosen: File[]) => {
    setError("");
    if (chosen.length > 8) { setError("Attach up to 8 files to one memory."); return; }
    if (chosen.some((file) => file.size > 50 * 1024 * 1024)) { setError("Each attachment must be 50 MB or smaller."); return; }
    setFiles(chosen);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || busy) return;
    if (year && (!/^\d{4}$/.test(year) || Number(year) < 1800 || Number(year) > new Date().getFullYear())) { setError("Enter a valid four-digit year."); return; }
    setBusy(true); setError("");
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), locationName: locationName.trim(), category, year: year.trim() || undefined, victims: victims ? Number(victims) : undefined, files });
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Your memory could not be saved. Please try again."); }
    finally { setBusy(false); }
  };

  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[1000] flex items-end justify-center bg-background/80 p-0 sm:items-center sm:p-4" onClick={onClose}>
    <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", damping: 26, stiffness: 280 }} onClick={(event) => event.stopPropagation()} className="glass-strong max-h-[88dvh] w-full overflow-y-auto rounded-t-3xl border border-border p-5 gold-glow sm:max-w-md sm:rounded-3xl" role="dialog" aria-modal="true" aria-labelledby="contribute-title">
      <div className="mb-4 flex items-center justify-between"><div><h2 id="contribute-title" className="font-display text-xl gold-text">Document a memory</h2><p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin size={11} />{latlng[0].toFixed(5)}, {latlng[1].toFixed(5)}</p></div><button type="button" aria-label="Close contribution form" onClick={onClose} className="p-1.5 text-muted-foreground hover:text-foreground"><X size={20} /></button></div>
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-[11px] uppercase tracking-wider text-muted-foreground">Title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What happened here?" className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm normal-case tracking-normal text-foreground focus:border-primary focus:outline-none" required maxLength={120} /></label>
        <label className="block text-[11px] uppercase tracking-wider text-muted-foreground">Place name<input value={locationName} onChange={(event) => setLocationName(event.target.value)} placeholder="Village, school, memorial or sector" className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm normal-case tracking-normal text-foreground focus:border-primary focus:outline-none" required maxLength={120} /></label>
        <fieldset><legend className="text-[11px] uppercase tracking-wider text-muted-foreground">Category</legend><div className="mt-1 flex flex-wrap gap-1.5">{CATEGORIES.map((item) => <button type="button" key={item} onClick={() => setCategory(item)} className={`chip ${category === item ? "chip-active" : ""}`}>{item}</button>)}</div></fieldset>
        <label className="block text-[11px] uppercase tracking-wider text-muted-foreground">History / testimony<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Share what happened, who was there, and what should be remembered…" rows={5} className="mt-1 w-full resize-none rounded-xl border border-border bg-input px-3 py-2.5 text-sm normal-case tracking-normal text-foreground focus:border-primary focus:outline-none" maxLength={8000} /></label>
        <div className="grid grid-cols-2 gap-3"><label className="block text-[11px] uppercase tracking-wider text-muted-foreground">Year<input inputMode="numeric" value={year} onChange={(event) => setYear(event.target.value)} placeholder="1994" className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none" maxLength={4} /></label><label className="block text-[11px] uppercase tracking-wider text-muted-foreground">Estimated victims<input type="number" value={victims} onChange={(event) => setVictims(event.target.value)} placeholder="Optional" min="0" max="10000000" className="mt-1 w-full rounded-xl border border-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none" /></label></div>
        <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"><Upload size={14} />{files.length ? `${files.length} file(s) attached` : "Attach photos, videos, audio or documents"}</button>
        <input ref={fileRef} type="file" accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.rtf" multiple className="hidden" onChange={(event) => chooseFiles(Array.from(event.target.files ?? []))} />
        {files.length > 0 && <ul className="space-y-1 text-[11px] text-muted-foreground">{files.map((file, index) => <li key={`${file.name}-${index}`} className="flex items-center gap-2 truncate"><ImageIcon size={12} className="shrink-0" /><span className="truncate">{file.name}</span><span className="ml-auto shrink-0">{(file.size / 1024 / 1024).toFixed(1)} MB</span></li>)}</ul>}
        <p className="text-[10px] leading-relaxed text-muted-foreground">Attachments should be shared with care and permission. Each file may be up to 50 MB.</p>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full py-3 text-sm">{busy && <Loader2 size={14} className="animate-spin" />}{busy ? "Saving memory…" : "Place memorial pin"}</Button>
      </form>
    </motion.div>
  </motion.div>;
}
