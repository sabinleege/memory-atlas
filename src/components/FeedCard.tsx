import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Send, Bookmark, MapPin, Music, Play } from "lucide-react";
import { ShareSheet } from "./ShareSheet";

export type FeedCategory =
  | "Memorial" | "Survivor Story" | "Healing" | "Historical Evidence"
  | "Community" | "Audio Testimony" | "Memorial Event";

export interface FeedItem {
  id: string;
  type: "story" | "image" | "audio" | "video";
  title: string;
  excerpt: string;
  author: string;
  date: string;
  location?: string;
  category: FeedCategory;
  emotion: "sorrow" | "remembrance" | "hope";
  cover?: string;        // gradient seed — uses gradient when no image
  aspect?: "square" | "tall" | "wide";
  likes?: number;
}

const GRADIENTS = [
  "linear-gradient(135deg, oklch(0.30 0.06 30), oklch(0.18 0.02 60))",
  "linear-gradient(135deg, oklch(0.32 0.05 60), oklch(0.18 0.01 80))",
  "linear-gradient(135deg, oklch(0.28 0.08 25), oklch(0.16 0.02 60))",
  "linear-gradient(135deg, oklch(0.34 0.06 80), oklch(0.18 0.02 60))",
  "linear-gradient(135deg, oklch(0.26 0.05 200), oklch(0.16 0.01 60))",
  "linear-gradient(135deg, oklch(0.30 0.07 50), oklch(0.18 0.02 30))",
];

function gradientFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

const aspectClass: Record<NonNullable<FeedItem["aspect"]>, string> = {
  square: "aspect-square",
  tall: "aspect-[3/4]",
  wide: "aspect-[4/3]",
};

export function FeedCard({ item }: { item: FeedItem }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const aspect = aspectClass[item.aspect ?? "square"];
  const bg = item.cover ?? gradientFor(item.id + item.title);

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="story-card overflow-hidden group"
      >
        <div
          className={`relative ${aspect} flex items-end p-3`}
          style={{ background: bg }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <span className="absolute top-2 left-2 chip chip-active text-[10px] py-0.5 px-2">
            {item.category}
          </span>
          {(item.type === "audio" || item.type === "video") && (
            <button className="absolute top-2 right-2 w-8 h-8 rounded-full glass-strong flex items-center justify-center text-primary">
              {item.type === "audio" ? <Music size={14} /> : <Play size={14} />}
            </button>
          )}
          <div className="relative z-10">
            <h3 className="text-sm font-display font-semibold text-white leading-snug line-clamp-2">{item.title}</h3>
            {item.location && (
              <p className="text-[10px] text-white/70 flex items-center gap-1 mt-0.5">
                <MapPin size={9} /> {item.location}
              </p>
            )}
          </div>
        </div>

        <div className="px-3 pt-2 pb-3">
          <p className="text-[11.5px] text-foreground/90 leading-relaxed line-clamp-3">
            <span className="font-semibold mr-1">{item.author}</span>
            {item.excerpt}
          </p>
          <div className="mt-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3 text-foreground">
              <button onClick={() => setLiked(!liked)} aria-label="Honor" className="flex items-center gap-1">
                <Heart size={16} className={liked ? "fill-memorial text-memorial" : ""} />
                <span className="text-[10px] text-muted-foreground">{(item.likes ?? 0) + (liked ? 1 : 0)}</span>
              </button>
              <button aria-label="Comment"><MessageCircle size={16} /></button>
              <button onClick={() => setShareOpen(true)} aria-label="Share"><Send size={16} /></button>
            </div>
            <button onClick={() => setSaved(!saved)} aria-label="Save">
              <Bookmark size={16} className={saved ? "fill-primary text-primary" : "text-foreground"} />
            </button>
          </div>
          <p className="mt-1.5 text-[9px] uppercase tracking-wider text-muted-foreground">{item.date}</p>
        </div>
      </motion.article>

      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} title={item.title} />
    </>
  );
}
