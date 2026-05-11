import { Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, User, Settings, Archive, Bookmark, BookOpen, MapPin,
  Bell, Shield, HelpCircle, LogOut, LogIn, Moon, Clock, Heart
} from "lucide-react";
import { useProfile } from "@/lib/profile-store";
import { useAuth, signOut } from "@/lib/use-auth";

interface SideMenuProps {
  open: boolean;
  onClose: () => void;
}

const sections = [
  {
    title: "You",
    items: [
      { to: "/profile" as const, icon: User, label: "Profile" },
      { to: "/archive" as const, icon: Archive, label: "Archive" },
      { to: "/saved" as const, icon: Bookmark, label: "Saved" },
    ],
  },
  {
    title: "Explore",
    items: [
      { to: "/" as const, icon: BookOpen, label: "Home Feed" },
      { to: "/map" as const, icon: MapPin, label: "Memory Map" },
      { to: "/timeline" as const, icon: Clock, label: "Timeline" },
      { to: "/reflect" as const, icon: Heart, label: "Reflection" },
      { to: "/stories" as const, icon: BookOpen, label: "Stories" },
    ],
  },
  {
    title: "Settings",
    items: [
      { to: "/settings" as const, icon: Settings, label: "Settings & privacy" },
      { to: "/settings" as const, icon: Bell, label: "Notifications" },
      { to: "/settings" as const, icon: Shield, label: "Security" },
      { to: "/settings" as const, icon: Moon, label: "Theme" },
      { to: "/settings" as const, icon: HelpCircle, label: "Help" },
    ],
  },
];

export function SideMenu({ open, onClose }: SideMenuProps) {
  const { profile } = useProfile();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleAuth = async () => {
    if (user) { await signOut(); onClose(); navigate({ to: "/" }); }
    else { onClose(); navigate({ to: "/auth" }); }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[900] bg-black/40"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            className="fixed top-0 left-0 bottom-0 z-[1000] w-[82%] max-w-[320px] bg-card border-r border-border flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Menu</h2>
              <button onClick={onClose} className="p-1 text-muted-foreground">
                <X size={18} />
              </button>
            </div>

            {/* Profile preview */}
            <Link
              to="/profile"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-4 border-b border-border hover:bg-muted transition-colors"
            >
              <div className="ig-ring">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="" className="w-12 h-12 rounded-full object-cover bg-card" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-foreground font-semibold border border-card">
                    {profile.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{profile.name}</p>
                <p className="text-[11px] text-muted-foreground truncate">@{profile.handle}</p>
              </div>
            </Link>

            <nav className="flex-1 overflow-y-auto py-2">
              {sections.map((section) => (
                <div key={section.title} className="py-2">
                  <p className="px-4 text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                    {section.title}
                  </p>
                  {section.items.map((item) => (
                    <Link
                      key={`${section.title}-${item.label}`}
                      to={item.to}
                      onClick={onClose}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      <item.icon size={18} className="text-muted-foreground" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              ))}
            </nav>

            <button onClick={handleAuth} className="flex items-center gap-3 px-4 py-3 text-sm text-foreground border-t border-border hover:bg-muted transition-colors">
              {user ? <LogOut size={18} className="text-muted-foreground" /> : <LogIn size={18} className="text-muted-foreground" />}
              <span>{user ? "Log out" : "Sign in / Sign up"}</span>
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
