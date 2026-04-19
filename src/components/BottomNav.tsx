import { Link, useLocation } from "@tanstack/react-router";
import { useRef } from "react";
import { Home, Search, PlusSquare, Heart, User as UserIcon, Camera } from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { fileToDataUrl } from "@/lib/profile-store";

export function BottomNav() {
  const location = useLocation();
  const { add } = useArchive();
  const fileRef = useRef<HTMLInputElement>(null);

  const navItems = [
    { to: "/" as const, icon: Home, label: "Home" },
    { to: "/stories" as const, icon: Search, label: "Stories" },
    { to: "/reflect" as const, icon: Heart, label: "Reflect" },
    { to: "/profile" as const, icon: UserIcon, label: "Profile" },
  ];

  const onCreate = async (file: File | null) => {
    if (!file) return;
    const url = await fileToDataUrl(file);
    add({ title: file.name.replace(/\.[^.]+$/, ""), category: "Photo", image: url });
  };

  return (
    <>
      <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 items-center px-2 h-[60px] pb-[env(safe-area-inset-bottom)]">
        {navItems.slice(0, 2).map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to;
          return (
            <Link key={to} to={to} className="flex items-center justify-center" aria-label={label}>
              <Icon size={24} className={isActive ? "text-foreground" : "text-muted-foreground"} strokeWidth={isActive ? 2.4 : 1.8} />
            </Link>
          );
        })}

        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center justify-center"
          aria-label="Create"
        >
          <PlusSquare size={26} className="text-foreground" strokeWidth={1.8} />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onCreate(e.target.files?.[0] ?? null)}
        />

        {navItems.slice(2).map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to;
          return (
            <Link key={to} to={to} className="flex items-center justify-center" aria-label={label}>
              <Icon size={24} className={isActive ? "text-foreground" : "text-muted-foreground"} strokeWidth={isActive ? 2.4 : 1.8} />
            </Link>
          );
        })}
      </nav>
      {/* hidden icon import keeps tree-shaker happy if needed */}
      <Camera className="hidden" size={0} />
    </>
  );
}
