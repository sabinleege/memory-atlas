import { useEffect, useState } from "react";

export interface Profile {
  name: string;
  handle: string;
  bio: string;
  avatar: string | null;
}

const KEY = "mudaheranwa.profile";

const defaultProfile: Profile = {
  name: "Guest",
  handle: "guest",
  bio: "Preserving memories, honoring history.",
  avatar: null,
};

function read(): Profile {
  if (typeof window === "undefined") return defaultProfile;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultProfile;
    return { ...defaultProfile, ...JSON.parse(raw) };
  } catch {
    return defaultProfile;
  }
}

function write(p: Profile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(p));
  window.dispatchEvent(new CustomEvent("profile:updated"));
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(defaultProfile);

  useEffect(() => {
    setProfile(read());
    const handler = () => setProfile(read());
    window.addEventListener("profile:updated", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("profile:updated", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const update = (patch: Partial<Profile>) => {
    const next = { ...read(), ...patch };
    write(next);
    setProfile(next);
  };

  return { profile, update };
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
