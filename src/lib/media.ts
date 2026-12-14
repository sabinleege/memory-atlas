export type MediaKind = "image" | "video" | "audio" | "document";

export function mediaKind(url: string): MediaKind {
  const path = url.split(/[?#]/)[0]?.toLowerCase() ?? "";
  if (/\.(jpe?g|png|webp|gif|avif|heic|heif)$/.test(path)) return "image";
  if (/\.(mp4|webm|mov|m4v|ogv)$/.test(path)) return "video";
  if (/\.(mp3|wav|ogg|m4a|aac|flac)$/.test(path)) return "audio";
  return "document";
}

export function mediaFileName(url: string): string {
  const path = url.split(/[?#]/)[0] ?? url;
  const encoded = path.split("/").pop() || "Document";
  try { return decodeURIComponent(encoded); } catch { return encoded; }
}
