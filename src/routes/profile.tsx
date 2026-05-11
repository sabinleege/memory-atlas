import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Grid3x3, Bookmark, Archive as ArchiveIcon, Share2, Settings as SettingsIcon } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { useProfile, fileToDataUrl, uploadAvatar } from "@/lib/profile-store";
import { useAuth } from "@/lib/use-auth";
import { useArchive } from "@/lib/archive-store";
import { ShareSheet } from "@/components/ShareSheet";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Mudaheranwa" },
      { name: "description", content: "Your personal story timeline and saved memories." },
      { property: "og:title", content: "Profile — Mudaheranwa" },
      { property: "og:description", content: "View your personal story timeline, saved memories, and pinned locations." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile, update } = useProfile();
  const { items } = useArchive();
  const fileRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [tab, setTab] = useState<"posts" | "saved" | "archive">("posts");
  const [shareOpen, setShareOpen] = useState(false);

  const { user } = useAuth();
  const onAvatar = async (file: File | null) => {
    if (!file) return;
    if (user) {
      try { const url = await uploadAvatar(user.id, file); update({ avatar: url }); return; } catch { /* fall back */ }
    }
    const url = await fileToDataUrl(file);
    update({ avatar: url });
  };

  const saveEdit = () => {
    update({ name: name.trim() || "Guest", bio: bio.trim() });
    setEditing(false);
  };

  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar title={`@${profile.handle}`} />

      <div className="px-4 pt-4">
        {/* Header row */}
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-5">
          <div className="ig-ring relative">
            {profile.avatar ? (
              <img src={profile.avatar} alt="" className="w-20 h-20 rounded-full object-cover bg-card" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center text-2xl font-semibold text-foreground border border-card">
                {profile.name.charAt(0)}
              </div>
            )}
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 bg-foreground text-background rounded-full p-1.5 border-2 border-background"
              aria-label="Change profile picture"
            >
              <Camera size={12} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onAvatar(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="flex-1 grid grid-cols-3 text-center">
            <div><p className="text-base font-semibold text-foreground">12</p><p className="text-[11px] text-muted-foreground">Stories</p></div>
            <div><p className="text-base font-semibold text-foreground">{items.length}</p><p className="text-[11px] text-muted-foreground">Archive</p></div>
            <div><p className="text-base font-semibold text-foreground">8</p><p className="text-[11px] text-muted-foreground">Pins</p></div>
          </div>
        </motion.div>

        {/* Name + bio */}
        <div className="mt-3">
          <p className="text-sm font-semibold text-foreground">{profile.name}</p>
          <p className="text-xs text-foreground mt-0.5">{profile.bio}</p>
        </div>

        {/* Action buttons */}
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={() => setEditing(true)}
            className="flex-1 bg-muted text-foreground text-xs font-medium py-1.5 rounded-lg"
          >
            Edit profile
          </button>
          <button
            onClick={() => setShareOpen(true)}
            className="flex-1 bg-muted text-foreground text-xs font-medium py-1.5 rounded-lg"
          >
            Share profile
          </button>
          <Link to="/settings" className="bg-muted text-foreground p-1.5 rounded-lg" aria-label="Settings">
            <SettingsIcon size={16} />
          </Link>
        </div>

        {/* Story highlights */}
        <div className="mt-5 flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {["Family", "Nyamata", "Songs", "Hope"].map((h) => (
            <div key={h} className="flex flex-col items-center shrink-0">
              <div className="ig-ring">
                <div className="w-14 h-14 rounded-full bg-muted border border-card" />
              </div>
              <span className="text-[10px] text-foreground mt-1">{h}</span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-3 grid grid-cols-3 border-t border-border">
          {[
            { key: "posts", icon: Grid3x3 },
            { key: "saved", icon: Bookmark },
            { key: "archive", icon: ArchiveIcon },
          ].map(({ key, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key as typeof tab)}
              className={`py-2.5 flex items-center justify-center border-t-2 -mt-px transition-colors ${
                tab === key ? "border-foreground text-foreground" : "border-transparent text-muted-foreground"
              }`}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === "posts" && (
          <div className="grid grid-cols-3 gap-1 mt-1">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="aspect-square bg-muted flex items-center justify-center text-[10px] text-muted-foreground">
                Story {i + 1}
              </div>
            ))}
          </div>
        )}

        {tab === "saved" && (
          <div className="mt-6 text-center text-xs text-muted-foreground">
            Bookmarked stories will appear here.
          </div>
        )}

        {tab === "archive" && (
          <div className="grid grid-cols-3 gap-1 mt-1">
            {items.length === 0 ? (
              <div className="col-span-3 mt-6 text-center">
                <p className="text-xs text-muted-foreground">Nothing in your archive yet.</p>
                <Link to="/archive" className="inline-block mt-2 text-xs text-memorial font-medium">Open archive →</Link>
              </div>
            ) : (
              items.map((it) => (
                <div key={it.id} className="aspect-square bg-muted overflow-hidden">
                  <img src={it.image} alt={it.title} className="w-full h-full object-cover" />
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-[1000] bg-black/40 flex items-end sm:items-center justify-center" onClick={() => setEditing(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-sm bg-card rounded-t-2xl sm:rounded-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <h2 className="text-sm font-semibold text-foreground mb-3">Edit profile</h2>
            <label className="block text-[11px] text-muted-foreground mb-1">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-muted text-foreground text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:border-memorial mb-3"
            />
            <label className="block text-[11px] text-muted-foreground mb-1">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full bg-muted text-foreground text-sm px-3 py-2 rounded-lg border border-border focus:outline-none focus:border-memorial resize-none"
            />
            <div className="mt-4 flex gap-2">
              <button onClick={() => setEditing(false)} className="flex-1 bg-muted text-foreground text-sm py-2 rounded-lg">Cancel</button>
              <button onClick={saveEdit} className="flex-1 bg-foreground text-background text-sm font-medium py-2 rounded-lg">Save</button>
            </div>
          </div>
        </div>
      )}

      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} title={`${profile.name} on Mudaheranwa`} />
    </div>
  );
}
