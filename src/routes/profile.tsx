import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MapPin, BookOpen, Bookmark, Settings, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Mudaheranwa" },
      { name: "description", content: "Your personal story timeline and saved memories." },
      { property: "og:title", content: "Profile — Mudaheranwa" },
      { property: "og:description", content: "View your personal story timeline, saved memories, and pinned locations." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const stats = [
    { icon: BookOpen, label: "Stories", value: "12" },
    { icon: MapPin, label: "Pins", value: "8" },
    { icon: Bookmark, label: "Saved", value: "24" },
  ];

  const menuItems = [
    { label: "My Stories", description: "View your personal timeline" },
    { label: "Saved Memories", description: "Bookmarked stories and pins" },
    { label: "Pinned Locations", description: "Places you've marked on the map" },
    { label: "Privacy Settings", description: "Control who sees your stories" },
  ];

  return (
    <div className="min-h-[calc(100dvh-60px)] bg-background px-4 pt-6 pb-20">
      {/* Profile header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center"
      >
        <div className="w-20 h-20 rounded-full bg-card border-2 border-border flex items-center justify-center">
          <span className="text-2xl font-semibold text-muted-foreground">M</span>
        </div>
        <h1 className="mt-3 text-lg font-semibold text-foreground">Guest User</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Preserving memories, honoring history</p>

        <button className="mt-3 px-4 py-1.5 rounded-lg bg-memorial text-memorial-foreground text-xs font-medium">
          Sign In to Save
        </button>
      </motion.div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="story-card flex flex-col items-center py-3">
            <Icon size={18} className="text-muted-foreground mb-1" />
            <span className="text-lg font-semibold text-foreground">{value}</span>
            <span className="text-[10px] text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      {/* Menu */}
      <div className="mt-6 flex flex-col gap-1">
        {menuItems.map((item) => (
          <button
            key={item.label}
            className="story-card flex items-center justify-between px-4 py-3"
          >
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">{item.label}</p>
              <p className="text-[11px] text-muted-foreground">{item.description}</p>
            </div>
            <ChevronRight size={16} className="text-muted-foreground" />
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-8 text-center">
        <p className="text-[11px] text-muted-foreground">
          "Kwibuka" — To Remember
        </p>
      </div>
    </div>
  );
}
