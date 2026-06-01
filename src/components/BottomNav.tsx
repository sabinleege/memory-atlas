import { Link, useLocation } from "@tanstack/react-router";
import { Home, MapPin, Bell, Heart, User as UserIcon } from "lucide-react";

export function BottomNav() {
  const location = useLocation();

  const items = [
    { to: "/" as const, icon: Home, label: "Home" },
    { to: "/map" as const, icon: MapPin, label: "Explore Map" },
    { to: "/notifications" as const, icon: Bell, label: "Alerts" },
    { to: "/reflect" as const, icon: Heart, label: "Reflect" },
    { to: "/profile" as const, icon: UserIcon, label: "Profile" },
  ];

  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 items-center px-2 h-[60px] pb-[env(safe-area-inset-bottom)]">
      {items.map(({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to;
        return (
          <Link key={to} to={to} className="flex flex-col items-center justify-center gap-0.5" aria-label={label}>
            <Icon size={22} className={isActive ? "text-primary" : "text-muted-foreground"} strokeWidth={isActive ? 2.4 : 1.8} />
            <span className={`text-[9px] tracking-wide ${isActive ? "text-primary" : "text-muted-foreground"}`}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
