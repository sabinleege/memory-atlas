import { createFileRoute } from "@tanstack/react-router";
import { MapView } from "@/components/MapView";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mudaheranwa — Preserve Memories, Honor History" },
      { name: "description", content: "A memory-preserving platform dedicated to documenting, sharing, and reflecting on the Genocide Against the Tutsi." },
      { property: "og:title", content: "Mudaheranwa — Preserve Memories, Honor History" },
      { property: "og:description", content: "Explore Rwanda through personal stories, survivor testimonies, and historical memories pinned to the map." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="flex flex-col h-dvh">
      <TopBar />
      <main className="flex-1 pb-[60px]">
        <MapView />
      </main>
    </div>
  );
}
