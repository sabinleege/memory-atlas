import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { useArchive } from "@/lib/archive-store";
import { fileToDataUrl } from "@/lib/profile-store";

export const Route = createFileRoute("/archive")({
  head: () => ({
    meta: [
      { title: "Archive — Mudaheranwa" },
      { name: "description", content: "A personal archive of objects, IDs, tools and photographs preserved for memory." },
      { property: "og:title", content: "Archive — Mudaheranwa" },
      { property: "og:description", content: "Preserve photos of meaningful objects, identification cards, and tools." },
    ],
  }),
  component: ArchivePage,
});

const CATEGORIES = ["Photo", "Tool", "ID", "Document", "Other"];

function ArchivePage() {
  const { items, add, remove } = useArchive();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onPick = async (f: File | null) => {
    if (!f) return;
    setPreview(await fileToDataUrl(f));
  };

  const submit = () => {
    if (!preview || !title.trim()) return;
    add({ title: title.trim(), category, description: description.trim(), image: preview });
    setOpen(false);
    setTitle(""); setDescription(""); setPreview(null); setCategory(CATEGORIES[0]);
  };

  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar title="Archive" />

      <div className="px-4 pt-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg font-semibold text-foreground">Your archive</h1>
            <p className="text-[11px] text-muted-foreground">Photos of tools, IDs, documents and keepsakes.</p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-1.5 bg-foreground text-background px-3 py-1.5 rounded-lg text-xs font-medium"
          >
            <Plus size={14} /> Add item
          </button>
        </div>

        {items.length === 0 ? (
          <div className="story-card p-8 text-center">
            <p className="text-sm font-medium text-foreground">Nothing here yet</p>
            <p className="text-xs text-muted-foreground mt-1">Tap “Add item” to preserve a photograph of a meaningful object.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {items.map((it) => (
              <div key={it.id} className="relative aspect-square overflow-hidden bg-muted group">
                <img src={it.image} alt={it.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-end justify-between p-1.5">
                  <span className="text-[10px] text-white bg-black/60 rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100">{it.category}</span>
                  <button
                    onClick={() => remove(it.id)}
                    className="text-white bg-black/60 rounded p-1 opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add item modal */}
      {open && (
        <div className="fixed inset-0 z-[1000] bg-black/40 flex items-end sm:items-center justify-center" onClick={() => setOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-sm bg-card rounded-t-2xl sm:rounded-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-foreground">New archive item</h2>
              <button onClick={() => setOpen(false)} className="text-muted-foreground"><X size={18} /></button>
            </div>

            <button
              onClick={() => fileRef.current?.click()}
              className="w-full aspect-video rounded-lg border-2 border-dashed border-border bg-muted flex items-center justify-center overflow-hidden"
            >
              {preview ? (
                <img src={preview} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs text-muted-foreground">Tap to choose a photo</span>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onPick(e.target.files?.[0] ?? null)}
            />

            <div className="mt-3 space-y-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title (e.g. Grandfather's hoe)"
                className="w-full bg-muted text-foreground text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:border-memorial"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-muted text-foreground text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:border-memorial"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description (optional)"
                rows={3}
                className="w-full bg-muted text-foreground text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:border-memorial resize-none"
              />
            </div>

            <button
              onClick={submit}
              disabled={!preview || !title.trim()}
              className="mt-3 w-full bg-foreground text-background text-sm font-medium py-2.5 rounded-lg disabled:opacity-40"
            >
              Save to archive
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
