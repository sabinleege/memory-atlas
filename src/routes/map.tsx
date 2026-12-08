import { createFileRoute } from "@tanstack/react-router";
import { MapView } from "@/components/MapView";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Memory Map — Mudaheranwa" },
      { name: "description", content: "Interactive map of Rwanda's memorial sites and survivor stories. Explore places of memory." },
      { property: "og:title", content: "Memory Map — Mudaheranwa" },
      { property: "og:description", content: "Walk Rwanda's living memory." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  return (
    <div className="flex flex-col h-dvh">
      <TopBar title="Explore Map" />
      <main className="flex-1 min-h-0 pb-[60px]">
        <MapView />
      </main>
    </div>
  );
}
