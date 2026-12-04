import { LogOut, LogIn } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "./ui/button";
import { useAuth, signOut } from "@/lib/use-auth";

interface TopBarProps {
  title?: string;
}

export function TopBar({ title = "Mudaheranwa" }: TopBarProps) {
  const { user } = useAuth();

  return (
    <>
      <header className="top-bar sticky top-0 z-40 flex items-center justify-between px-4 h-14">
        <Link to="/" className="text-xl font-display font-semibold gold-text">
          {title}
        </Link>
        <div className="flex items-center gap-1">
          {user ? <Button variant="ghost" size="icon" title="Sign out" aria-label="Sign out" onClick={() => void signOut()}><LogOut /></Button> : <Button asChild variant="ghost" size="sm"><Link to="/auth"><LogIn /> Sign in</Link></Button>}
        </div>
      </header>
    </>
  );
}
