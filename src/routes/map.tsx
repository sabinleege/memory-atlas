import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { MapView } from "@/components/MapView";
import { TopBar } from "@/components/TopBar";

const search = z.object({ contribute: z.string().optional() });

export const Route = createFileRoute("/map")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Memory Map — Mudaheranwa" },
      { name: "description", content: "Interactive map of Rwanda's memorial sites and survivor stories. Tap to contribute." },
      { property: "og:title", content: "Memory Map — Mudaheranwa" },
      { property: "og:description", content: "Walk Rwanda's living memory. Tap to drop a pin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const s = Route.useSearch();
  return (
    <div className="flex flex-col h-dvh">
      <TopBar title="Memory Map" />
      <main className="flex-1 min-h-0 pb-[60px]">
        <MapView contributeMode={s.contribute === "1"} />
      </main>
    </div>
  );
}
