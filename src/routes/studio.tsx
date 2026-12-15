import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Upload, Video, Square, Loader2, MapPin, Clapperboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopBar } from "@/components/TopBar";
import { MapView } from "@/components/MapView";
import { useAuth } from "@/lib/use-auth";
import { createContribution, uploadContributionMedia } from "@/lib/contributions";

export const Route = createFileRoute("/studio")({
  head: () => ({ meta: [
    { title: "Creator Studio — Mudaheranwa" },
    { name: "description", content: "Upload or record video testimonies and photos, and add memories to the map." },
    { property: "og:title", content: "Creator Studio — Mudaheranwa" },
    { property: "og:description", content: "Create reels and place memories on the map." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: StudioPage,
});

function StudioPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (!loading && !user) void navigate({ to: "/profile" }); }, [loading, user, navigate]);
  if (!user) return <p role="status" className="p-8 text-center text-muted-foreground">Loading studio…</p>;
  return (
    <div className="min-h-dvh pb-[76px]">
      <TopBar title="Creator Studio" />
      <div className="mx-auto max-w-xl space-y-8 px-4 py-5">
        <CreatePost userId={user.id} onDone={() => void navigate({ to: "/profile" })} />
        <section>
          <h2 className="flex items-center gap-2 text-2xl"><MapPin size={20} className="text-primary" /> Add to the map</h2>
          <p className="mb-3 text-sm text-muted-foreground">Tap the place where it happened to document a memory with all its details.</p>
          <div className="h-[520px] overflow-hidden rounded-lg border border-border">
            <MapView editable contributeMode />
          </div>
        </section>
      </div>
    </div>
  );
}

function CreatePost({ userId, onDone }: { userId: string; onDone: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [testimony, setTestimony] = useState("");
  const [place, setPlace] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  const [live, setLive] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const cam = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f)); setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);

  const openCamera = async () => {
    setError("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      stream.current = s; setLive(true);
      requestAnimationFrame(() => { if (cam.current) { cam.current.srcObject = s; void cam.current.play(); } });
    } catch { setError("Camera access was not allowed. Please allow your camera and microphone, or upload a video instead."); }
  };
  const startRec = () => {
    if (!stream.current) return;
    const chunks: Blob[] = [];
    const r = new MediaRecorder(stream.current);
    r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    r.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      setFiles([new File([blob], `recording-${Date.now()}.webm`, { type: "video/webm" })]);
      stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setLive(false);
    };
    recorder.current = r; r.start(); setRecording(true);
  };
  const stopRec = () => { recorder.current?.stop(); setRecording(false); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!files.length || !title.trim() || busy) return;
    setBusy(true); setError("");
    try {
      const media_urls: string[] = [];
      for (const f of files) media_urls.push(await uploadContributionMedia(userId, f));
      await createContribution({ user_id: userId, title: title.trim(), category: "Survivor Story", testimony: testimony.trim(), media_urls, ...(place.trim() ? { location_name: place.trim() } : {}) });
      onDone();
    } catch (err) { setError(err instanceof Error ? err.message : "Your post could not be shared. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <section>
      <h2 className="flex items-center gap-2 text-2xl"><Clapperboard size={20} className="text-primary" /> Create a post</h2>
      <p className="mb-3 text-sm text-muted-foreground">Upload a video or photos, or record your testimony now. Videos appear in Reels.</p>
      <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-card p-4">
        {live && <video ref={cam} muted playsInline className="w-full max-h-72 bg-background" />}
        {!live && previews.length > 0 && (
          <div className="grid grid-cols-3 gap-1">
            {files.map((f, i) => f.type.startsWith("video") ? <video key={i} src={previews[i]} controls playsInline className="col-span-3 max-h-64 w-full bg-background" /> : <img key={i} src={previews[i]} alt="" className="aspect-square w-full object-cover" />)}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" disabled={live} onClick={() => input.current?.click()}><Upload /> Upload</Button>
          {!live ? <Button type="button" variant="outline" onClick={() => void openCamera()}><Video /> Record</Button>
            : recording ? <Button type="button" variant="destructive" onClick={stopRec}><Square /> Stop</Button>
            : <Button type="button" onClick={startRec}><Video /> Start recording</Button>}
        </div>
        <input ref={input} type="file" multiple accept="video/mp4,video/webm,video/quicktime,video/x-m4v,image/*" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
        <label className="block text-sm">Title<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full bg-input border border-border rounded-md p-2" /></label>
        <label className="block text-sm">Reel description<textarea required maxLength={2000} rows={4} value={testimony} onChange={(e) => setTestimony(e.target.value)} placeholder="Describe the story, the people involved and what viewers should remember…" className="mt-1 w-full bg-input border border-border rounded-md p-2 resize-none" /></label>
        <label className="block text-sm">Place (optional)<input maxLength={120} value={place} onChange={(e) => setPlace(e.target.value)} className="mt-1 w-full bg-input border border-border rounded-md p-2" /></label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={!files.length || busy} className="w-full">{busy ? <Loader2 className="animate-spin" /> : <Upload />}{busy ? "Sharing…" : "Share post"}</Button>
      </form>
    </section>
  );
}
