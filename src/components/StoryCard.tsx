import { motion } from "framer-motion";
import { Bookmark, Heart, MapPin, Music } from "lucide-react";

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
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="story-card p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-foreground leading-tight truncate">
            {story.title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
            {story.excerpt}
          </p>
        </div>
        <div className={`pin-${story.pinType} w-3 h-3 rounded-full shrink-0 mt-1`} />
      </div>

      <div className="mt-3 flex items-center gap-3 text-muted-foreground">
        <span className="flex items-center gap-1 text-[11px]">
          <MapPin size={12} />
          {story.location}
        </span>
        <span className="text-[11px]">{story.date}</span>
        {story.hasSong && <Music size={12} className="text-memorial" />}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex gap-2">
          <span className={`emotion-tag ${emotionColors[story.emotionTag]}`}>
            {story.emotionTag}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1.5 text-muted-foreground hover:text-memorial transition-colors">
            <Heart size={16} />
          </button>
          <button className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
            <Bookmark size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
