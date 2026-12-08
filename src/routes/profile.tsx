import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, Clapperboard, Grid3x3, Settings, Info, LogOut, Camera, Loader2, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { useAuth, signOut } from "@/lib/use-auth";
import { useProfile, uploadAvatar } from "@/lib/profile-store";
import { supabase } from "@/integrations/supabase/client";
import type { Contribution } from "@/lib/contributions";
import { reelVideo } from "@/lib/reels";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "Profile — Mudaheranwa" },
    { name: "description", content: "Your reels, memories and Creator Studio on Mudaheranwa." },
    { property: "og:title", content: "Profile — Mudaheranwa" },
    { property: "og:description", content: "Your shared reels and memories." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, loading } = useAuth();
  const { profile, update } = useProfile();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Contribution[]>([]);
  const [tab, setTab] = useState<"reels" | "memories">("reels");
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => { if (!loading && !user) void navigate({ to: "/auth" }); }, [loading, user, navigate]);
  useEffect(() => {
    if (!user) return;
    supabase.from("contributions").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setPosts((data ?? []) as Contribution[]));
  }, [user]);

  if (!user) return <p role="status" className="p-8 text-center text-muted-foreground">Loading profile…</p>;
  const reels = posts.filter((p) => reelVideo(p));
  const memories = posts.filter((p) => !reelVideo(p));
  const shown = tab === "reels" ? reels : memories;
  const verifiedCount = posts.filter((p) => p.verified).length;

  return (
    <div className="min-h-dvh pb-[76px] max-w-xl mx-auto">
      <header className="top-bar sticky top-0 z-40 grid grid-cols-[minmax(0,1fr)_auto] items-center px-4 h-14">
        <h1 className="truncate text-xl font-display font-semibold">@{profile.handle || "member"}</h1>
        <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu /></Button>
      </header>

      <section className="px-5 pt-5">
        <div className="flex items-center gap-6">
          {profile.avatar ? <img src={profile.avatar} alt="" className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-primary/60" />
            : <div className="h-20 w-20 shrink-0 rounded-full bg-card border border-border flex items-center justify-center text-2xl font-display gold-text">{(profile.name || "M").charAt(0)}</div>}
          <div className="grid flex-1 grid-cols-3 text-center">
            <Stat n={reels.length} label="Reels" /><Stat n={memories.length} label="Memories" /><Stat n={verifiedCount} label="Verified" />
          </div>
        </div>
        <p className="mt-3 font-semibold">{profile.name}</p>
        {profile.bio && <p className="text-sm text-muted-foreground whitespace-pre-line">{profile.bio}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>Edit profile</Button>
          <Button size="sm" asChild><Link to="/studio"><Clapperboard /> Creator Studio</Link></Button>
        </div>
      </section>

      <div className="mt-5 grid grid-cols-2 border-t border-border">
        <TabBtn active={tab === "reels"} onClick={() => setTab("reels")} label="Reels"><Clapperboard size={18} /></TabBtn>
        <TabBtn active={tab === "memories"} onClick={() => setTab("memories")} label="Memories"><Grid3x3 size={18} /></TabBtn>
      </div>
      {shown.length === 0 ? (
        <div className="py-14 text-center text-sm text-muted-foreground">
          <p>{tab === "reels" ? "No reels shared yet." : "No memories placed yet."}</p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link to="/studio">Open Creator Studio</Link></Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-0.5">
          {shown.map((p) => <GridTile key={p.id} item={p} />)}
        </div>
      )}

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="w-72">
          <SheetHeader><SheetTitle className="font-display gold-text text-2xl">Menu</SheetTitle></SheetHeader>
          <nav className="mt-4 flex flex-col gap-1 px-2">
            <MenuLink icon={<Clapperboard size={18} />} label="Creator Studio" onClick={() => { setMenuOpen(false); void navigate({ to: "/studio" }); }} />
            <MenuLink icon={<Settings size={18} />} label="Settings & profile" onClick={() => { setMenuOpen(false); setEditOpen(true); }} />
            <MenuLink icon={<Info size={18} />} label="About Mudaheranwa" onClick={() => { setMenuOpen(false); setAboutOpen(true); }} />
            <MenuLink icon={<LogOut size={18} />} label="Sign out" onClick={async () => { setMenuOpen(false); await signOut(); void navigate({ to: "/" }); }} />
          </nav>
        </SheetContent>
      </Sheet>

      <EditProfile open={editOpen} onOpenChange={setEditOpen} userId={user.id} profile={profile} update={update} />

      <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display text-2xl gold-text">About Mudaheranwa</DialogTitle></DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>Mudaheranwa preserves the memory of the Genocide Against the Tutsi through places and personal stories.</p>
            <p><strong className="text-foreground">Explore Map</strong> — view memorial sites and what happened there. It is view-only.</p>
            <p><strong className="text-foreground">Reels</strong> — watch video testimonies shared by the community.</p>
            <p><strong className="text-foreground">Creator Studio</strong> — upload or record videos and photos, and add memories to the map.</p>
            <p className="flex items-center gap-1.5"><VerifiedBadge /> The verified badge is given only by Mudaheranwa moderators after reviewing a post.</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return <div><p className="text-lg font-semibold">{n}</p><p className="text-xs text-muted-foreground">{label}</p></div>;
}
function TabBtn({ active, onClick, label, children }: { active: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return <button onClick={onClick} aria-label={label} aria-pressed={active} className={`flex justify-center py-3 border-t-2 -mt-px ${active ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>{children}</button>;
}
function MenuLink({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return <button onClick={onClick} className="flex items-center gap-3 rounded-md px-3 py-3 text-left text-sm hover:bg-card">{icon}{label}</button>;
}

function GridTile({ item }: { item: Contribution }) {
  const video = reelVideo(item);
  const photo = item.media_urls?.find((u) => /\.(jpe?g|png|webp|gif)(?:[?#]|$)/i.test(u));
  return (
    <Link to="/story/$id" params={{ id: item.id }} className="relative aspect-square bg-card overflow-hidden" aria-label={item.title}>
      {video ? <video src={`${video}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
        : photo ? <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" />
        : <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center"><ImageIcon size={18} className="text-muted-foreground" /><span className="mt-1 line-clamp-2 text-[10px]">{item.title}</span></div>}
      {video && <Clapperboard size={14} className="absolute right-1.5 top-1.5 text-white drop-shadow" />}
      {item.verified && <span className="absolute left-1.5 top-1.5"><VerifiedBadge /></span>}
    </Link>
  );
}

function EditProfile({ open, onOpenChange, userId, profile, update }: {
  open: boolean; onOpenChange: (o: boolean) => void; userId: string;
  profile: ReturnType<typeof useProfile>["profile"]; update: ReturnType<typeof useProfile>["update"];
}) {
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setName(profile.name); setHandle(profile.handle); setBio(profile.bio); setError(""); } }, [open, profile]);
  const changeAvatar = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true); setError("");
    try { await update({ avatar: await uploadAvatar(userId, f) }); } catch { setError("Your photo could not be uploaded. Please try again."); }
    finally { setBusy(false); }
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try { await update({ name: name.trim(), handle: handle.trim().replace(/^@/, ""), bio: bio.trim() }); onOpenChange(false); }
    catch { setError("Your profile could not be saved. Please try again."); }
    finally { setBusy(false); }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-display text-2xl">Edit profile</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-3">
          <button type="button" onClick={() => fileRef.current?.click()} className="mx-auto flex flex-col items-center gap-1 text-sm text-primary">
            {profile.avatar ? <img src={profile.avatar} alt="" className="h-20 w-20 rounded-full object-cover" /> : <span className="flex h-20 w-20 items-center justify-center rounded-full border border-border bg-card"><Camera /></span>}
            Change profile photo
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void changeAvatar(e.target.files?.[0])} />
          <label className="block text-sm">Name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="mt-1 w-full bg-input border border-border rounded-md p-2" /></label>
          <label className="block text-sm">Username<input value={handle} onChange={(e) => setHandle(e.target.value)} maxLength={30} className="mt-1 w-full bg-input border border-border rounded-md p-2" /></label>
          <label className="block text-sm">Bio<textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={300} rows={3} className="mt-1 w-full bg-input border border-border rounded-md p-2 resize-none" /></label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full">{busy && <Loader2 className="animate-spin" />}Save</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
