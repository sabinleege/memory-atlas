import { createFileRoute } from "@tanstack/react-router";
import { MapView } from "@/components/MapView";
import { TopBar } from "@/components/TopBar";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Memory Map — Mudaheranwa" },
      { name: "description", content: "An interactive map of Rwanda's memorial sites, survivor stories, and historical locations. Tap anywhere to contribute." },
      { property: "og:title", content: "Memory Map — Mudaheranwa" },
      { property: "og:description", content: "Walk Rwanda's living memory. Tap to drop a pin and document history." },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  return (
    <div className="flex flex-col h-dvh">
      <TopBar title="Memory Map" />
      <main className="flex-1 pb-[60px]">
        <MapView />
      </main>
    </div>
  );
}
