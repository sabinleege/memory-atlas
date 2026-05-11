import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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
  } catch { return defaultProfile; }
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

    // Sync with DB profile if authenticated
    const sync = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("profiles")
        .select("display_name,handle,bio,avatar_url")
        .eq("user_id", user.id).maybeSingle();
      if (data) {
        const merged: Profile = {
          ...read(),
          name: data.display_name ?? read().name,
          handle: data.handle ?? read().handle,
          bio: data.bio ?? read().bio,
          avatar: data.avatar_url ?? read().avatar,
        };
        write(merged); setProfile(merged);
      }
    };
    sync();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => sync());

    return () => {
      window.removeEventListener("profile:updated", handler);
      window.removeEventListener("storage", handler);
      subscription.unsubscribe();
    };
  }, []);

  const update = async (patch: Partial<Profile>) => {
    const next = { ...read(), ...patch };
    write(next); setProfile(next);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("profiles").update({
        display_name: next.name,
        handle: next.handle,
        bio: next.bio,
        avatar_url: next.avatar,
      }).eq("user_id", user.id);
    }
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

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop() ?? "png";
  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("avatars").upload(path, file, {
    upsert: true, contentType: file.type,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
}
