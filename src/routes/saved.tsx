import { createFileRoute } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved — Mudaheranwa" },
      { name: "description", content: "Stories and pins you have bookmarked." },
      { property: "og:title", content: "Saved — Mudaheranwa" },
      { property: "og:description", content: "Your saved memories and bookmarked locations." },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar title="Saved" />
      <div className="px-4 pt-6 text-center">
        <div className="story-card p-8">
          <Bookmark size={28} className="mx-auto text-muted-foreground mb-2" />
          <p className="text-sm font-medium text-foreground">No saved items yet</p>
          <p className="text-xs text-muted-foreground mt-1">Bookmark stories and pins to find them here.</p>
        </div>
      </div>
    </div>
  );
}
