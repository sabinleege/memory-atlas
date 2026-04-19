import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { StoryCard, type Story } from "@/components/StoryCard";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "Stories — Mudaheranwa" },
      { name: "description", content: "Read and share stories of remembrance, survival, and hope." },
      { property: "og:title", content: "Stories — Mudaheranwa" },
      { property: "og:description", content: "Survivor testimonies and personal memories from across Rwanda." },
    ],
  }),
  component: StoriesPage,
});

const sampleStories: Story[] = [
  { id: "1", title: "My Grandmother's Garden in Nyamata", excerpt: "She tended flowers even in the darkest days. I remember the scent of jasmine mixing with morning mist over the hills...", author: "Marie K.", date: "Apr 7, 2024", location: "Nyamata", emotionTag: "remembrance", hasSong: true, pinType: "white" },
  { id: "2", title: "The Church Bell That Still Rings", excerpt: "Every Sunday the bell rings at Ntarama. It calls not for prayer, but for remembrance.", author: "Jean-Pierre M.", date: "Apr 12, 2024", location: "Ntarama", emotionTag: "sorrow", pinType: "red" },
  { id: "3", title: "Songs My Father Taught Me", excerpt: "He sang of the hills and the rivers. Of a Rwanda that was whole. I carry his melodies so the next generation may hear them.", author: "Emmanuel N.", date: "Mar 28, 2024", location: "Kigali", emotionTag: "hope", hasSong: true, pinType: "white" },
  { id: "4", title: "Walking the Path to Murambi", excerpt: "Each step on this road carries weight. The silence here speaks louder than any words.", author: "Claudine U.", date: "Apr 2, 2024", location: "Murambi", emotionTag: "sorrow", pinType: "red" },
  { id: "5", title: "New Trees in Gasabo", excerpt: "We planted 100 trees last week. Each one named after someone we lost. As they grow, so does our memory of them.", author: "Patrick H.", date: "Apr 15, 2024", location: "Gasabo", emotionTag: "hope", pinType: "gray" },
];

function StoriesPage() {
  const [search, setSearch] = useState("");

  const filtered = sampleStories.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar title="Stories" />

      <div className="px-4 pt-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="sr-only">Stories</h2>
          <div className="relative flex-1 mr-2">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stories..."
              className="w-full bg-muted text-foreground text-sm pl-9 pr-4 py-2 rounded-full border border-border focus:outline-none focus:border-memorial placeholder:text-muted-foreground"
            />
          </div>
          <button className="flex items-center gap-1.5 bg-foreground text-background px-3 py-2 rounded-full text-xs font-medium">
            <Plus size={14} /> Share
          </button>
        </div>

        {/* Story rings (IG-style) */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-3 mb-2 border-b border-border">
          {sampleStories.map((s) => (
            <div key={`ring-${s.id}`} className="flex flex-col items-center shrink-0 w-16">
              <div className="ig-ring">
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-sm font-semibold text-foreground border border-card">
                  {s.author.charAt(0)}
                </div>
              </div>
              <span className="text-[10px] text-foreground mt-1 truncate max-w-full">{s.author.split(" ")[0]}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {filtered.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </div>
    </div>
  );
}
