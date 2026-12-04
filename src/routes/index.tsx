import { createFileRoute } from "@tanstack/react-router";
import { ReelsFeed } from "@/components/ReelsFeed";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Reels — Mudaheranwa" },
    { name: "description", content: "Watch and share personal video testimonies of remembrance, survival, and hope." },
    { property: "og:title", content: "Reels — Mudaheranwa" },
    { property: "og:description", content: "Preserve a voice. Share a story. Watch video testimonies from the community." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ReelsFeed,
});