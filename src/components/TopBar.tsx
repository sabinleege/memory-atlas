import { useState } from "react";
import { Menu, Heart, Send } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { SideMenu } from "./SideMenu";

interface TopBarProps {
  title?: string;
}

export function TopBar({ title = "Mudaheranwa" }: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="top-bar sticky top-0 z-40 flex items-center justify-between px-4 h-12">
        <button
          onClick={() => setMenuOpen(true)}
          className="p-1.5 text-foreground"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <h1 className="text-base font-semibold text-foreground tracking-tight">{title}</h1>
        <div className="flex items-center gap-1">
          <button className="p-1.5 text-foreground" aria-label="Notifications">
            <Heart size={20} />
          </button>
          <Link to="/reflect" className="p-1.5 text-foreground" aria-label="Messages">
            <Send size={20} />
          </Link>
        </div>
      </header>
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
