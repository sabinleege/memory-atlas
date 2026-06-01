import { useState } from "react";
import { Menu, Bell, Send } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { SideMenu } from "./SideMenu";

interface TopBarProps {
  title?: string;
}

export function TopBar({ title = "Mudaheranwa" }: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="top-bar sticky top-0 z-40 flex items-center justify-between px-4 h-14">
        <button
          onClick={() => setMenuOpen(true)}
          className="p-1.5 text-foreground"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <Link to="/" className="text-base font-display font-semibold tracking-tight gold-text">
          {title}
        </Link>
        <div className="flex items-center gap-1">
          <Link to="/notifications" className="p-1.5 text-foreground" aria-label="Notifications">
            <Bell size={19} />
          </Link>
          <Link to="/reflect" className="p-1.5 text-foreground" aria-label="Reflect">
            <Send size={19} />
          </Link>
        </div>
      </header>
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
