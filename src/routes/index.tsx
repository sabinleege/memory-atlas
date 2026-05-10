import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Sparkles, ArrowRight, Heart } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { FeedCard, type FeedItem, type FeedCategory } from "@/components/FeedCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mudaheranwa — A Living Memorial Archive" },
      { name: "description", content: "Preserve memories, honor history, and heal together. Share survivor stories, document memorial sites, and discover Rwanda's living memory map." },
      { property: "og:title", content: "Mudaheranwa — A Living Memorial Archive" },
      { property: "og:description", content: "A community-powered platform to remember, document, and heal." },
    ],
  }),
  component: HomePage,
});

const CATEGORIES: ("All" | FeedCategory)[] = [
  "All", "Memorial", "Survivor Story", "Healing", "Historical Evidence",
  "Community", "Audio Testimony", "Memorial Event",
];

const FEED: FeedItem[] = [
  { id: "f1", type: "story", title: "My Grandmother's Garden in Nyamata", excerpt: "She tended flowers even in the darkest days. The scent of jasmine still lives in my memory.", author: "Marie K.", date: "Apr 7, 2024", location: "Nyamata", category: "Survivor Story", emotion: "remembrance", aspect: "tall", likes: 142 },
  { id: "f2", type: "audio", title: "The Bell of Ntarama Still Rings", excerpt: "Each Sunday it calls — not for prayer, but for remembrance.", author: "Jean-Pierre M.", date: "Apr 12, 2024", location: "Ntarama", category: "Audio Testimony", emotion: "sorrow", aspect: "square", likes: 88 },
  { id: "f3", type: "story", title: "Songs My Father Taught Me", excerpt: "He sang of the hills and the rivers. Of a Rwanda that was whole.", author: "Emmanuel N.", date: "Mar 28, 2024", location: "Kigali", category: "Healing", emotion: "hope", aspect: "wide", likes: 207 },
  { id: "f4", type: "story", title: "Walking the Path to Murambi", excerpt: "Each step on this road carries weight. The silence here speaks louder than words.", author: "Claudine U.", date: "Apr 2, 2024", location: "Murambi", category: "Memorial", emotion: "sorrow", aspect: "tall", likes: 312 },
  { id: "f5", type: "story", title: "100 Trees for 100 Names", excerpt: "We planted 100 trees last week. Each named after someone we lost. As they grow, our memory grows too.", author: "Patrick H.", date: "Apr 15, 2024", location: "Gasabo", category: "Community", emotion: "hope", aspect: "square", likes: 421 },
  { id: "f6", type: "video", title: "Survivor Testimony — Bisesero", excerpt: "Three days hiding in the hills. We held each other through the cold.", author: "Eric R.", date: "Apr 18, 2024", location: "Bisesero", category: "Survivor Story", emotion: "remembrance", aspect: "tall", likes: 98 },
  { id: "f7", type: "image", title: "Found Document — 1994", excerpt: "An ID card recovered from a survivor's family archive.", author: "Archive Project", date: "Apr 20, 2024", category: "Historical Evidence", emotion: "sorrow", aspect: "square", likes: 56 },
  { id: "f8", type: "story", title: "Healing Circle in Huye", excerpt: "We meet every Friday. We talk. We listen. We carry each other forward.", author: "Aline D.", date: "Apr 22, 2024", location: "Huye", category: "Healing", emotion: "hope", aspect: "wide", likes: 173 },
  { id: "f9", type: "story", title: "30th Commemoration — Amahoro Stadium", excerpt: "Thirty thousand candles. Thirty years. We will never forget.", author: "Mudaheranwa", date: "Apr 7, 2024", location: "Kigali", category: "Memorial Event", emotion: "remembrance", aspect: "tall", likes: 1204 },
];

function HomePage() {
  const [filter, setFilter] = useState<"All" | FeedCategory>("All");
  const filtered = useMemo(
    () => filter === "All" ? FEED : FEED.filter((f) => f.category === filter),
    [filter]
  );

  return (
    <div className="min-h-dvh pb-24">
      <TopBar />

      {/* Hero */}
      <section className="relative px-5 pt-6 pb-8 overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-50"
          style={{
            background: "radial-gradient(circle at 30% 20%, oklch(0.78 0.13 78 / 0.15), transparent 50%), radial-gradient(circle at 80% 80%, oklch(0.58 0.14 28 / 0.12), transparent 50%)"
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary mb-3 flex items-center gap-2">
            <Sparkles size={11} /> A living memorial
          </p>
          <h1 className="hero-title text-[34px] sm:text-5xl">
            Memory is how we <span className="gold-text italic">honor</span> what was lost,<br />
            and how we build what comes next.
          </h1>
          <p className="mt-4 text-sm text-muted-foreground max-w-md leading-relaxed">
            Share stories, document memorial sites, and walk Rwanda's living memory together.
          </p>
          <div className="mt-5 flex gap-2">
            <Link to="/map" className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 text-xs">
              <MapPin size={14} /> Explore the map
            </Link>
            <Link to="/stories" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs glass border border-border text-foreground">
              <Heart size={14} /> Read stories
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Map preview card */}
      <section className="px-5 mb-6">
        <Link to="/map" className="story-card block overflow-hidden relative">
          <div
            className="h-40 relative"
            style={{
              background: "linear-gradient(135deg, oklch(0.20 0.01 60), oklch(0.14 0.005 60)), url('https://api.maptiler.com/maps/streets/static/30,-2,7/600x300.png?key=demo') center/cover",
            }}
          >
            <div className="absolute inset-0 opacity-60" style={{
              background: "radial-gradient(circle at 35% 60%, oklch(0.78 0.13 78 / 0.4), transparent 30%), radial-gradient(circle at 60% 45%, oklch(0.58 0.14 28 / 0.5), transparent 25%), radial-gradient(circle at 50% 70%, oklch(0.97 0.01 80 / 0.3), transparent 20%)"
            }} />
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-primary">Interactive map</p>
                <h3 className="text-base font-display text-foreground">Walk the Memory Map</h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">12 categories · Tap anywhere to contribute</p>
              </div>
              <span className="btn-gold w-9 h-9 rounded-full flex items-center justify-center"><ArrowRight size={16} /></span>
            </div>
          </div>
        </Link>
      </section>

      {/* Filters */}
      <section className="px-5 mb-4">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setFilter(c)} className={`chip ${filter === c ? "chip-active" : ""}`}>
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* Masonry feed */}
      <section className="px-3">
        <div className="masonry">
          {filtered.map((item) => (
            <FeedCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Footer cta */}
      <section className="px-5 mt-10">
        <div className="glass rounded-2xl p-5 text-center">
          <p className="text-[10px] uppercase tracking-[0.25em] text-primary">Contribute</p>
          <h3 className="font-display text-2xl mt-1">Your memory belongs here.</h3>
          <p className="text-xs text-muted-foreground mt-1.5">
            Drop a pin on the map to document a place, or share a story to honor a life.
          </p>
          <Link to="/map" className="btn-gold inline-flex items-center gap-2 mt-4 px-5 py-2.5 text-xs">
            Add a memorial <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
