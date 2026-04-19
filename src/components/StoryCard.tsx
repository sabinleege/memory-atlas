import { useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, Heart, MapPin, Music, Send, MessageCircle } from "lucide-react";
import { ShareSheet } from "./ShareSheet";

export interface Story {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  location: string;
  emotionTag: "sorrow" | "remembrance" | "hope";
  hasSong?: boolean;
  hasMedia?: boolean;
  pinType: "white" | "gray" | "red";
}

const emotionColors: Record<string, string> = {
  sorrow: "emotion-tag-active",
  remembrance: "emotion-tag",
  hope: "emotion-tag",
};

export function StoryCard({ story }: { story: Story }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="story-card overflow-hidden"
      >
        {/* Card header — IG style */}
        <div className="flex items-center justify-between px-3 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="ig-ring">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold text-foreground border border-card">
                {story.author.charAt(0)}
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{story.author}</p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-1 truncate">
                <MapPin size={10} /> {story.location}
              </p>
            </div>
          </div>
          <div className={`pin-${story.pinType} w-2.5 h-2.5 rounded-full shrink-0`} />
        </div>

        {/* Cover */}
        <div className="aspect-square bg-muted flex items-center justify-center px-6 text-center">
          <h3 className="text-sm font-semibold text-foreground leading-snug">{story.title}</h3>
        </div>

        {/* Action row */}
        <div className="flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-3">
            <button onClick={() => setLiked(!liked)} aria-label="Like">
              <Heart size={22} className={liked ? "fill-memorial text-memorial" : "text-foreground"} />
            </button>
            <button aria-label="Comment">
              <MessageCircle size={22} className="text-foreground" />
            </button>
            <button onClick={() => setShareOpen(true)} aria-label="Share">
              <Send size={22} className="text-foreground" />
            </button>
            {story.hasSong && <Music size={20} className="text-memorial" />}
          </div>
          <button onClick={() => setSaved(!saved)} aria-label="Save">
            <Bookmark size={22} className={saved ? "fill-foreground text-foreground" : "text-foreground"} />
          </button>
        </div>

        {/* Excerpt + meta */}
        <div className="px-3 pb-3">
          <p className="text-xs text-foreground leading-relaxed">
            <span className="font-semibold">{story.author}</span>{" "}
            {story.excerpt}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <span className={`emotion-tag ${emotionColors[story.emotionTag]}`}>{story.emotionTag}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{story.date}</span>
          </div>
        </div>
      </motion.article>

      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} title={story.title} />
    </>
  );
}
