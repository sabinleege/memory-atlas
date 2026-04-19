import { useEffect, useState } from "react";

export interface ArchiveItem {
  id: string;
  title: string;
  category: string; // tool, ID, document, photo, other
  description?: string;
  image: string; // data URL
  createdAt: number;
}

const KEY = "mudaheranwa.archive";

const seed: ArchiveItem[] = [];

function read(): ArchiveItem[] {
  if (typeof window === "undefined") return seed;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return seed;
    return JSON.parse(raw) as ArchiveItem[];
  } catch {
    return seed;
  }
}

function write(items: ArchiveItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("archive:updated"));
}

export function useArchive() {
  const [items, setItems] = useState<ArchiveItem[]>([]);

  useEffect(() => {
    setItems(read());
    const handler = () => setItems(read());
    window.addEventListener("archive:updated", handler);
    return () => window.removeEventListener("archive:updated", handler);
  }, []);

  const add = (item: Omit<ArchiveItem, "id" | "createdAt">) => {
    const next: ArchiveItem = { ...item, id: crypto.randomUUID(), createdAt: Date.now() };
    const all = [next, ...read()];
    write(all);
    setItems(all);
  };

  const remove = (id: string) => {
    const all = read().filter((i) => i.id !== id);
    write(all);
    setItems(all);
  };

  return { items, add, remove };
}
