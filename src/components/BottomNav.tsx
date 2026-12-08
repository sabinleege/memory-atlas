import { Link, useLocation } from "@tanstack/react-router";
import { MapPin, Clapperboard, User } from "lucide-react";
import { useAuth } from "@/lib/use-auth";
import { useProfile } from "@/lib/profile-store";

export function BottomNav() {
  const location = useLocation();
  const { user } = useAuth();
  const { profile } = useProfile();
  const items = [
    { to: "/map" as const, icon: MapPin, label: "Explore Map" },
    { to: "/" as const, icon: Clapperboard, label: "Reels" },
  ];
  const profileActive = location.pathname === "/profile";

  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-50 grid grid-cols-3 items-center px-2 h-[60px] pb-[env(safe-area-inset-bottom)]">
      {items.map(({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to;
        return (
          <Link key={to} to={to} className="flex flex-col items-center justify-center gap-0.5" aria-label={label}>
            <Icon size={22} className={isActive ? "text-primary" : "text-muted-foreground"} strokeWidth={isActive ? 2.4 : 1.8} />
            <span className={`text-[9px] tracking-wide ${isActive ? "text-primary" : "text-muted-foreground"}`}>{label}</span>
          </Link>
        );
      })}
      <Link to={user ? "/profile" : "/auth"} className="flex flex-col items-center justify-center gap-0.5" aria-label="Profile">
        {user && profile.avatar ? (
          <img src={profile.avatar} alt="" className={`h-6 w-6 rounded-full object-cover ${profileActive ? "ring-2 ring-primary" : ""}`} />
        ) : (
          <User size={22} className={profileActive ? "text-primary" : "text-muted-foreground"} strokeWidth={profileActive ? 2.4 : 1.8} />
        )}
        <span className={`text-[9px] tracking-wide ${profileActive ? "text-primary" : "text-muted-foreground"}`}>Profile</span>
      </Link>
    </nav>
  );
}
