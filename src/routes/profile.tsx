import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, Clapperboard, Grid3x3, Settings, Info, LogOut, Camera, Loader2, ImageIcon, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { useAuth, signOut } from "@/lib/use-auth";
import { useProfile, uploadAvatar } from "@/lib/profile-store";
import { supabase } from "@/integrations/supabase/client";
import type { Contribution } from "@/lib/contributions";
import { reelVideo } from "@/lib/reels";
import { CONNECTION_OPTIONS, emptyAccountDetails, loadAccountDetails, parseAccountDetails, saveAccountDetails, type AccountDetailsFormState } from "@/lib/account-details";
import { mediaKind } from "@/lib/media";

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
  const [welcome, setWelcome] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    if (!user) { setPosts([]); return; }
    void supabase.from("contributions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).then(({ data }) => setPosts((data ?? []) as Contribution[]));
    void loadAccountDetails(user.id).then((details) => { if (!details) { setWelcome(true); setEditOpen(true); } }).catch(() => undefined);
  }, [user]);

  const reels = posts.filter((post) => reelVideo(post));
  const memories = posts.filter((post) => !reelVideo(post));
  const shown = tab === "reels" ? reels : memories;
  const verifiedCount = posts.filter((post) => post.verified).length;

  return <div className="mx-auto min-h-dvh max-w-xl pb-[76px]">
    <header className="top-bar grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center px-4">
      <h1 className="truncate font-display text-xl font-semibold">@{user ? profile.handle || "member" : "your_profile"}</h1>
      <Button variant="ghost" size="icon" aria-label="Open profile menu" onClick={() => setMenuOpen(true)}><Menu /></Button>
    </header>

    <section className="px-5 pt-5">
      <div className="flex items-center gap-6">
        {user && profile.avatar ? <img src={profile.avatar} alt="Your profile" className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-primary/60" />
          : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-border bg-card font-display text-2xl gold-text">{(user ? profile.name || "M" : "M").charAt(0)}</div>}
        <div className="grid flex-1 grid-cols-3 text-center"><Stat n={reels.length} label="Reels" /><Stat n={memories.length} label="Memories" /><Stat n={verifiedCount} label="Verified" /></div>
      </div>
      <p className="mt-3 font-semibold">{user ? profile.name : "Your memorial profile"}</p>
      {user ? profile.bio && <p className="whitespace-pre-line text-sm text-muted-foreground">{profile.bio}</p> : <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Sign in to see your past reels, geographical memories and verified posts.</p>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        {user ? <><Button variant="outline" size="sm" onClick={() => { setWelcome(false); setEditOpen(true); }}>Edit profile</Button><Button size="sm" asChild><Link to="/studio"><Clapperboard /> Creator Studio</Link></Button></>
          : <Button variant="outline" size="sm" className="col-span-2" onClick={() => setMenuOpen(true)}>Open account menu</Button>}
      </div>
    </section>

    <div className="mt-5 grid grid-cols-2 border-t border-border">
      <TabBtn active={tab === "reels"} onClick={() => setTab("reels")} label="Reels"><Clapperboard size={18} /></TabBtn>
      <TabBtn active={tab === "memories"} onClick={() => setTab("memories")} label="Memories"><Grid3x3 size={18} /></TabBtn>
    </div>
    {loading ? <p role="status" className="py-14 text-center text-sm text-muted-foreground">Loading profile…</p> : shown.length === 0 ? <div className="px-5 py-14 text-center text-sm text-muted-foreground">
      <p>{!user ? "Your posts will appear here after you sign in." : tab === "reels" ? "No reels shared yet." : "No memories placed yet."}</p>
      {user && <Button asChild variant="outline" size="sm" className="mt-3"><Link to="/studio">Open Creator Studio</Link></Button>}
    </div> : <div className="grid grid-cols-3 gap-0.5">{shown.map((post) => <GridTile key={post.id} item={post} />)}</div>}

    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
      <SheetContent side="right" className="w-80 max-w-[88vw]">
        <div className="flex h-full flex-col">
          <SheetHeader><SheetTitle className="font-display text-2xl gold-text">Menu</SheetTitle></SheetHeader>
          <nav className="mt-4 flex flex-col gap-1 px-2" aria-label="Profile tools">
            {user && <><MenuLink icon={<Clapperboard size={18} />} label="Creator Studio" onClick={() => { setMenuOpen(false); void navigate({ to: "/studio" }); }} /><MenuLink icon={<Settings size={18} />} label="Settings & profile" onClick={() => { setMenuOpen(false); setWelcome(false); setEditOpen(true); }} /></>}
            <MenuLink icon={<Info size={18} />} label="About Mudaheranwa" onClick={() => { setMenuOpen(false); setAboutOpen(true); }} />
          </nav>
          <div className="mt-auto border-t border-border p-3">
            {user ? <MenuLink icon={<LogOut size={18} />} label="Sign out" onClick={async () => { setMenuOpen(false); await signOut(); }} /> : <div className="space-y-2">
              <p className="px-3 pb-1 text-[11px] text-muted-foreground">Sign in to create and view your own memories.</p>
              <Link to="/auth" search={{ mode: "signin" }} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm hover:bg-card"><LogIn size={18} /> Sign in</Link>
              <Link to="/auth" search={{ mode: "signup" }} onClick={() => setMenuOpen(false)} className="btn-gold flex items-center justify-center gap-2 px-3 py-3 text-sm"><UserPlus size={18} /> Create account</Link>
            </div>}
          </div>
        </div>
      </SheetContent>
    </Sheet>

    {user && <EditProfile open={editOpen} welcome={welcome} onOpenChange={(open) => { setEditOpen(open); if (!open) setWelcome(false); }} userId={user.id} profile={profile} update={update} />}
    <Dialog open={aboutOpen} onOpenChange={setAboutOpen}><DialogContent><DialogHeader><DialogTitle className="font-display text-2xl gold-text">About Mudaheranwa</DialogTitle></DialogHeader><div className="space-y-3 text-sm text-muted-foreground">
      <p>Mudaheranwa preserves the memory of the Genocide Against the Tutsi through places and personal stories.</p>
      <p><strong className="text-foreground">Explore Map</strong> — discover nearby places and open their testimony, history, photos, videos and documents.</p>
      <p><strong className="text-foreground">Creator Studio</strong> — record or upload stories and contribute place-based memories.</p>
      <p>Your telephone, age, location and background answers stay private.</p>
      <p className="flex flex-wrap items-center gap-1.5"><VerifiedBadge /> Given only by authorised moderators after review.</p>
    </div></DialogContent></Dialog>
  </div>;
}

function Stat({ n, label }: { n: number; label: string }) { return <div><p className="text-lg font-semibold">{n}</p><p className="text-xs text-muted-foreground">{label}</p></div>; }
function TabBtn({ active, onClick, label, children }: { active: boolean; onClick: () => void; label: string; children: React.ReactNode }) { return <button onClick={onClick} aria-label={label} aria-pressed={active} className={`-mt-px flex justify-center border-t-2 py-3 ${active ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>{children}</button>; }
function MenuLink({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) { return <button onClick={onClick} className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-sm hover:bg-card">{icon}{label}</button>; }

function GridTile({ item }: { item: Contribution }) {
  const video = reelVideo(item);
  const photo = item.media_urls?.find((url) => mediaKind(url) === "image");
  return <Link to="/story/$id" params={{ id: item.id }} className="relative aspect-square overflow-hidden bg-card" aria-label={item.title}>
    {video ? <video src={`${video}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" /> : photo ? <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center"><ImageIcon size={18} className="text-muted-foreground" /><span className="mt-1 line-clamp-2 text-[10px]">{item.title}</span></div>}
    {video && <Clapperboard size={14} className="absolute right-1.5 top-1.5 text-foreground drop-shadow" />}{item.verified && <span className="absolute left-1.5 top-1.5"><VerifiedBadge /></span>}
  </Link>;
}

function EditProfile({ open, onOpenChange, welcome, userId, profile, update }: {
  open: boolean; onOpenChange: (open: boolean) => void; welcome: boolean; userId: string;
  profile: ReturnType<typeof useProfile>["profile"]; update: ReturnType<typeof useProfile>["update"];
}) {
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [details, setDetails] = useState<AccountDetailsFormState>(emptyAccountDetails);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setName(profile.name); setHandle(profile.handle); setBio(profile.bio); setError(""); setDetails(emptyAccountDetails);
    void loadAccountDetails(userId).then((saved) => { if (saved) setDetails(saved); }).catch((caught) => setError(caught instanceof Error ? caught.message : "Your private details could not be loaded."));
  }, [open, userId, profile]);

  const setDetail = (key: keyof AccountDetailsFormState, value: string) => setDetails((current) => ({ ...current, [key]: value }));
  const changeAvatar = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true); setError("");
    try { await update({ avatar: await uploadAvatar(userId, file) }); } catch { setError("Your photo could not be uploaded. Please try again."); }
    finally { setBusy(false); }
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); setError("");
    if (!/^[a-zA-Z0-9._]{3,30}$/.test(handle.trim().replace(/^@/, ""))) { setError("Username must be 3–30 letters, numbers, dots or underscores."); return; }
    const parsed = parseAccountDetails(details);
    if ("error" in parsed) { setError(parsed.error ?? "Check your private welcome details"); return; }
    setBusy(true);
    try {
      await saveAccountDetails(userId, parsed.data);
      await update({ name: name.trim(), handle: handle.trim().replace(/^@/, ""), bio: bio.trim() });
      onOpenChange(false);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Your profile could not be saved. Please try again."); }
    finally { setBusy(false); }
  };

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle className="font-display text-2xl">{welcome ? "Welcome to Mudaheranwa" : "Settings & profile"}</DialogTitle></DialogHeader>
    <p className="text-xs leading-relaxed text-muted-foreground">Your public profile contains your photo, name, username and bio. Your telephone, age, location and background remain private.</p>
    <form onSubmit={save} className="space-y-3">
      <button type="button" onClick={() => fileRef.current?.click()} className="mx-auto flex flex-col items-center gap-1 text-sm text-primary">{profile.avatar ? <img src={profile.avatar} alt="Your profile" className="h-20 w-20 rounded-full object-cover" /> : <span className="flex h-20 w-20 items-center justify-center rounded-full border border-border bg-card"><Camera /></span>}Change profile photo</button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(event) => void changeAvatar(event.target.files?.[0])} />
      <label className="block text-sm">Name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} className="mt-1 w-full rounded-md border border-border bg-input p-2" /></label>
      <label className="block text-sm">Username<input value={handle} onChange={(event) => setHandle(event.target.value)} maxLength={30} className="mt-1 w-full rounded-md border border-border bg-input p-2" /></label>
      <label className="block text-sm">Bio<textarea value={bio} onChange={(event) => setBio(event.target.value)} maxLength={300} rows={3} className="mt-1 w-full resize-none rounded-md border border-border bg-input p-2" /></label>
      <div className="border-t border-border pt-3"><h3 className="mb-2 text-lg">Private welcome details</h3><div className="space-y-3">
        <label className="block text-xs">Telephone number (optional)<input type="tel" value={details.phone} onChange={(event) => setDetail("phone", event.target.value)} maxLength={30} className="mt-1 w-full rounded-md border border-border bg-input p-2" /></label>
        <label className="block text-xs">Which best describes you?<select required value={details.connection_to_genocide} onChange={(event) => setDetail("connection_to_genocide", event.target.value)} className="mt-1 w-full rounded-md border border-border bg-input p-2"><option value="">Choose one</option>{CONNECTION_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
        <label className="block text-xs">Age<input type="number" min="0" max="120" required value={details.age} onChange={(event) => setDetail("age", event.target.value)} className="mt-1 w-full rounded-md border border-border bg-input p-2" /></label>
        <label className="block text-xs">Where do you currently live?<input required value={details.current_location} onChange={(event) => setDetail("current_location", event.target.value)} maxLength={160} placeholder="City, country" className="mt-1 w-full rounded-md border border-border bg-input p-2" /></label>
      </div></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy} className="w-full">{busy && <Loader2 className="animate-spin" />}Save profile</Button>
    </form>
  </DialogContent></Dialog>;
}
