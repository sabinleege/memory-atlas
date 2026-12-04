import type { Contribution } from "./contributions";

export function reelVideo(item: Contribution): string | undefined {
  return item.media_urls?.find(url => /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i.test(url));
}

export function reelStories(items: Contribution[]) {
  return items.filter(item => Boolean(reelVideo(item)));
}