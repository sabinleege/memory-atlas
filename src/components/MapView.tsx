import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { GoogleMemoryMap } from "./GoogleMemoryMap";
import { Button } from "./ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, MapPin, Plus, Upload, Calendar, Users, Loader2, ArrowRight, Flame } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { VerifiedBadge } from "./VerifiedBadge";
import { useContributions, createContribution, uploadContributionMedia } from "@/lib/contributions";


export type IncidentCategory =
  | "Memorial Site" | "Mass Grave" | "Roadblock" | "Killing Site"
  | "Refugee Point" | "Escape Route" | "Safe House" | "Resistance Area"
  | "Church" | "School" | "Community Center" | "Survivor Story";

const CATEGORIES: IncidentCategory[] = [
  "Memorial Site", "Mass Grave", "Roadblock", "Killing Site",
  "Refugee Point", "Escape Route", "Safe House", "Resistance Area",
  "Church", "School", "Community Center", "Survivor Story",
];

const CATEGORY_COLOR: Record<IncidentCategory, string> = {
  "Memorial Site": "oklch(0.82 0.14 80)",
  "Mass Grave": "oklch(0.58 0.14 28)",
  "Roadblock": "oklch(0.65 0.18 35)",
  "Killing Site": "oklch(0.45 0.16 25)",
  "Refugee Point": "oklch(0.75 0.10 200)",
  "Escape Route": "oklch(0.70 0.12 160)",
  "Safe House": "oklch(0.78 0.10 140)",
  "Resistance Area": "oklch(0.70 0.14 50)",
  "Church": "oklch(0.85 0.05 80)",
  "School": "oklch(0.72 0.10 220)",
  "Community Center": "oklch(0.65 0.08 280)",
  "Survivor Story": "oklch(0.97 0.01 80)",
};

interface Pin {
  id: string;
  lat: number;
  lng: number;
  category: IncidentCategory;
  title: string;
  description: string;
  year?: string;
  victims?: number;
  authorName?: string;
  photoUrl?: string;
  candles?: number;
  verified?: boolean;
  isReal?: boolean; // true if backed by DB row (has /story/$id)
}

const SEED_PINS: Pin[] = [
  { id: "seed-1", lat: -1.9536, lng: 30.0606, category: "Memorial Site", title: "Kigali Genocide Memorial", description: "Over 250,000 victims rest here.", year: "1994", victims: 250000 },
  { id: "seed-2", lat: -2.1492, lng: 30.0972, category: "Church", title: "Nyamata Church Memorial", description: "Site where thousands sought refuge.", year: "1994", victims: 10000 },
  { id: "seed-3", lat: -2.2069, lng: 30.1247, category: "Church", title: "Ntarama Church Memorial", description: "Memorial preserving the truth.", year: "1994", victims: 5000 },
  { id: "seed-4", lat: -2.5833, lng: 29.6167, category: "School", title: "Murambi Memorial", description: "Technical school in Nyamagabe.", year: "1994", victims: 50000 },
];


interface MapViewProps {
  fullscreen?: boolean;
  contributeMode?: boolean;
  /** Creator mode: tapping the map drops a new memory. Explorer mode is view-only. */
  editable?: boolean;
}

export function MapView({ fullscreen = true, contributeMode = false, editable = false }: MapViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<IncidentCategory | "all">("all");
  const [flyCenter, setFlyCenter] = useState<[number, number] | null>(null);
  const [draftLatLng, setDraftLatLng] = useState<[number, number] | null>(null);
  const [showHint, setShowHint] = useState(contributeMode);
  const [authors, setAuthors] = useState<Record<string, { name: string; avatar: string | null }>>({});
  const [candleCounts, setCandleCounts] = useState<Record<string, number>>({});
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items: dbItems, refresh } = useContributions();

  useEffect(() => { setShowHint(contributeMode); }, [contributeMode]);

  // Enrich contributions with author profile + candle counts
  useEffect(() => {
    if (dbItems.length === 0) return;
    const ids = Array.from(new Set(dbItems.map((c) => c.user_id)));
    const cids = dbItems.map((c) => c.id);
    (async () => {
      const [{ data: profs }, { data: rxns }] = await Promise.all([
        supabase.from("profiles").select("user_id,display_name,handle,avatar_url").in("user_id", ids),
        supabase.from("reactions").select("contribution_id").in("contribution_id", cids),
      ]);
      const am: Record<string, { name: string; avatar: string | null }> = {};
      profs?.forEach((p) => {
        am[p.user_id] = { name: p.display_name || p.handle || "Anonymous", avatar: p.avatar_url };
      });
      setAuthors(am);
      const cc: Record<string, number> = {};
      rxns?.forEach((r) => { cc[r.contribution_id] = (cc[r.contribution_id] ?? 0) + 1; });
      setCandleCounts(cc);
    })();
  }, [dbItems]);

  const allPins: Pin[] = [
    ...SEED_PINS,
    ...dbItems
      .filter((c) => c.lat != null && c.lng != null)
      .map((c) => {
        const photo = (c.media_urls ?? []).find((u) => /\.(jpe?g|png|webp|gif)$/i.test(u));
        return {
          id: c.id,
          lat: c.lat as number,
          lng: c.lng as number,
          category: (CATEGORIES.includes(c.category as IncidentCategory) ? c.category : "Memorial Site") as IncidentCategory,
          title: c.title,
          description: c.testimony ?? "",
          year: c.year ? String(c.year) : undefined,
          victims: c.victim_count ?? undefined,
          authorName: authors[c.user_id]?.name,
          photoUrl: photo,
          candles: candleCounts[c.id] ?? 0,
          isReal: true,
          verified: Boolean(c.verified),
        };
      }),
  ];

  const filtered = allPins.filter((p) => {
    const matchesSearch = !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || p.category === filter;
    return matchesSearch && matchesFilter;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filtered.length > 0) setFlyCenter([filtered[0].lat, filtered[0].lng]);
  };

  const handleMapClick = (latlng: [number, number]) => {
    if (!editable) return;
    if (!user) {
      navigate({ to: "/auth" });
      return;
    }
    setDraftLatLng(latlng);
    setShowHint(false);
  };

  const submitContribution = async (data: {
    title: string; category: IncidentCategory; description: string;
    year?: string; victims?: number; files: File[];
  }) => {
    if (!user || !draftLatLng) return;
    const media_urls: string[] = [];
    for (const f of data.files) {
      media_urls.push(await uploadContributionMedia(user.id, f));
    }
    await createContribution({
      user_id: user.id,
      title: data.title,
      category: data.category,
      testimony: data.description || undefined,
      year: data.year ? Number(data.year) : undefined,
      victim_count: data.victims,
      lat: draftLatLng[0],
      lng: draftLatLng[1],
      media_urls,
    });
    setDraftLatLng(null);
    await refresh();
  };

  return (
    <div className={`relative w-full overflow-hidden ${fullscreen ? "h-full" : "h-[420px] rounded-2xl border border-border"}`}>
      <div className="absolute top-3 left-3 right-3 z-[500] space-y-2">
        <form onSubmit={handleSubmit} className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Rwanda — Kigali, Nyamata, Murambi..."
            className="w-full glass-strong text-foreground text-sm pl-9 pr-9 py-2.5 rounded-full focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <X size={16} />
            </button>
          )}
        </form>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button onClick={() => setFilter("all")} className={`chip ${filter === "all" ? "chip-active" : ""}`}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setFilter(c)} className={`chip ${filter === c ? "chip-active" : ""}`}>{c}</button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {editable && showHint && (
          <motion.div
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            className="absolute bottom-16 left-3 right-3 z-[500] flex justify-center pointer-events-none"
          >
            <div className="glass-strong gold-glow px-4 py-2 rounded-full text-xs text-foreground flex items-center gap-2">
              <Plus size={14} className="text-primary" />
              {user ? "Tap anywhere on the map to drop a memorial pin" : "Sign in to contribute"}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <GoogleMemoryMap points={filtered} center={flyCenter} draft={draftLatLng} onSelect={setSelectedId} onClick={handleMapClick} />
      {filtered.filter(pin => pin.id === selectedId).map(pin => (
                <div key={pin.id} className="absolute bottom-16 left-3 right-3 sm:left-auto sm:w-80 z-[500] glass-strong rounded-lg p-4 text-sm max-h-[45%] overflow-auto">
                  <Button aria-label="Close memory" variant="ghost" size="icon" className="float-right" onClick={() => setSelectedId(null)}><X /></Button>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: CATEGORY_COLOR[pin.category] }} />
                    <strong style={{ color: "oklch(0.97 0.01 80)" }}>{pin.title}</strong>
                    {pin.verified && <VerifiedBadge />}
                  </div>
                  {pin.photoUrl && (
                    <img src={pin.photoUrl} alt="" style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 10, marginBottom: 8 }} />
                  )}
                  {pin.description && (
                    <p style={{ color: "oklch(0.78 0.02 70)", lineHeight: 1.45, margin: "4px 0 6px" }}>
                      {pin.description.length > 140 ? pin.description.slice(0, 140) + "…" : pin.description}
                    </p>
                  )}
                  {pin.authorName && (
                    <p style={{ color: "oklch(0.65 0.02 70)", fontSize: 10, margin: "2px 0" }}>
                      Contributed by <span style={{ color: "oklch(0.82 0.14 80)" }}>{pin.authorName}</span>
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1 mt-1.5" style={{ color: "oklch(0.7 0.02 70)" }}>
                    <span style={chip}>{pin.category}</span>
                    {pin.year && <span style={chip}><Calendar size={9} style={{ display: "inline", marginRight: 3 }} />{pin.year}</span>}
                    {pin.victims != null && <span style={chip}><Users size={9} style={{ display: "inline", marginRight: 3 }} />{pin.victims.toLocaleString()}</span>}
                    {pin.isReal && (pin.candles ?? 0) > 0 && (
                      <span style={chip}><Flame size={9} style={{ display: "inline", marginRight: 3 }} />{pin.candles}</span>
                    )}
                  </div>
                  {pin.isReal && (
                    <Link
                      to="/story/$id"
                      params={{ id: pin.id }}
                      style={{
                        display: "inline-flex", alignItems: "center", gap: 6, marginTop: 10,
                        padding: "6px 12px", borderRadius: 9999,
                        background: "linear-gradient(135deg, oklch(0.88 0.14 85), oklch(0.72 0.14 70))",
                        color: "oklch(0.16 0.005 60)", fontSize: 11, fontWeight: 600, textDecoration: "none",
                      }}
                    >
                      Explore more <ArrowRight size={11} />
                    </Link>
                  )}
                </div>
      ))}

      <AnimatePresence>
        {draftLatLng && (
          <ContributeModal
            latlng={draftLatLng}
            onClose={() => setDraftLatLng(null)}
            onSubmit={submitContribution}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const chip: React.CSSProperties = {
  padding: "2px 8px", borderRadius: 9999, fontSize: 10,
  border: "1px solid oklch(0.78 0.13 78 / 0.3)",
};

function ContributeModal({
  latlng,
  onClose,
  onSubmit,
}: {
  latlng: [number, number];
  onClose: () => void;
  onSubmit: (data: { title: string; category: IncidentCategory; description: string; year?: string; victims?: number; files: File[] }) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IncidentCategory>("Memorial Site");
  const [year, setYear] = useState("");
  const [victims, setVictims] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        year: year.trim() || undefined,
        victims: victims ? Number(victims) : undefined,
        files,
      });
    } catch (e) { setError(e instanceof Error ? e.message : "Your memory could not be saved. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 280 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[88vh] overflow-y-auto gold-glow"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-display gold-text">Document a Memory</h2>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin size={11} /> {latlng[0].toFixed(4)}, {latlng[1].toFixed(4)}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="text-[11px] text-muted-foreground uppercase tracking-wider">Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What happened here?"
              className="mt-1 w-full bg-input text-foreground text-sm px-3 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary" required maxLength={120} />
          </div>

          <div>
            <label className="text-[11px] text-muted-foreground uppercase tracking-wider">Category</label>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button type="button" key={c} onClick={() => setCategory(c)} className={`chip ${category === c ? "chip-active" : ""}`}>{c}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] text-muted-foreground uppercase tracking-wider">Description / Testimony</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Share what happened, who was there, what should be remembered..." rows={4}
              className="mt-1 w-full bg-input text-foreground text-sm px-3 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary resize-none" maxLength={2000} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-muted-foreground uppercase tracking-wider">Year</label>
              <input value={year} onChange={(e) => setYear(e.target.value)} placeholder="1994"
                className="mt-1 w-full bg-input text-foreground text-sm px-3 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary" maxLength={4} />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground uppercase tracking-wider">Estimated victims</label>
              <input type="number" value={victims} onChange={(e) => setVictims(e.target.value)} placeholder="optional" min="0"
                className="mt-1 w-full bg-input text-foreground text-sm px-3 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary" />
            </div>
          </div>

          <button type="button" onClick={() => fileRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-border text-xs text-muted-foreground hover:border-primary hover:text-primary transition-colors"
          >
            <Upload size={14} /> {files.length > 0 ? `${files.length} file(s) attached` : "Attach photos or audio"}
          </button>
          <input ref={fileRef} type="file" accept="image/*,audio/*" multiple className="hidden"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />

          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Contributions are treated with respect and preserved for the community.
          </p>

           {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
           <Button type="submit" disabled={busy} className="w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
            {busy && <Loader2 size={14} className="animate-spin" />}
            Place memorial pin
           </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
