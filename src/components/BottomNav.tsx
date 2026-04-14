import { Link, useLocation } from "@tanstack/react-router";
import { MapPin, BookOpen, MessageCircle, User } from "lucide-react";

const navItems = [
  { to: "/" as const, icon: MapPin, label: "Map" },
  { to: "/stories" as const, icon: BookOpen, label: "Stories" },
  { to: "/reflect" as const, icon: MessageCircle, label: "Reflect" },
  { to: "/profile" as const, icon: User, label: "Profile" },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      {navItems.map(({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to || (to === "/" && location.pathname === "/");
        return (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-center gap-1 px-3 py-1.5 transition-colors"
          >
            <Icon
              size={22}
              className={isActive ? "text-memorial" : "text-muted-foreground"}
              strokeWidth={isActive ? 2.5 : 1.5}
            />
            <span
              className={`text-[10px] font-medium ${
                isActive ? "text-memorial" : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
