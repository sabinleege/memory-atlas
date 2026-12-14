import { Link } from "@tanstack/react-router";

interface TopBarProps { title?: string }

export function TopBar({ title = "Mudaheranwa" }: TopBarProps) {
  return <header className="top-bar flex h-14 items-center px-4">
    <Link to="/" className="font-display text-xl font-semibold gold-text">{title}</Link>
  </header>;
}
