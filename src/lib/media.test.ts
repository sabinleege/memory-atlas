import { test } from "node:test";
import assert from "node:assert/strict";
import { mediaKind } from "./media";

test("map memories recognise photos, videos, audio and documents", () => {
  assert.equal(mediaKind("https://cdn.example/photo.jpg"), "image");
  assert.equal(mediaKind("https://cdn.example/testimony.mp4"), "video");
  assert.equal(mediaKind("https://cdn.example/interview.mp3"), "audio");
  assert.equal(mediaKind("https://cdn.example/history.pdf"), "document");
});

test("media recognition ignores URL query strings", () => {
  assert.equal(mediaKind("https://cdn.example/history.pdf?download=1"), "document");
});
