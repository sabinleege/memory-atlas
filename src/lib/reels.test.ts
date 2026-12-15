import { test } from "node:test";
import assert from "node:assert/strict";
import { reelStories, reelVideo } from "./reels";
import type { Contribution } from "./contributions";

const video: Contribution = { id: "video", user_id: "owner", title: "My story", category: "Survivor Story", testimony: "A memory", year: null, victim_count: null, location_name: null, lat: null, lng: null, media_urls: ["https://example.org/story.mp4"], audio_url: null, status: "approved", created_at: "2026-01-01", updated_at: "2026-01-01" };
test("Reels shows video stories, not photograph-only contributions", () => {
  const photograph = { ...video, id: "photo", media_urls: ["https://example.org/photo.jpg"] };
  assert.deepEqual(reelStories([photograph, video]).map(item => item.id), ["video"]);
  assert.equal(reelVideo(video), "https://example.org/story.mp4");
});