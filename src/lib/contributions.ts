import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Contribution {
  id: string;
  user_id: string;
  title: string;
  category: string;
  testimony: string | null;
  year: number | null;
  victim_count: number | null;
  location_name: string | null;
  lat: number | null;
  lng: number | null;
  media_urls: string[] | null;
  audio_url: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  verified?: boolean;
  verified_by?: string | null;
  verified_at?: string | null;
}

export function useContributions() {
  const [items, setItems] = useState<Contribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    const { data, error: queryError } = await supabase
      .from("contributions")
      .select("*")
      .order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setItems((data ?? []) as Contribution[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { items, loading, error, refresh };
}

export async function uploadContributionMedia(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("contribution-media").upload(path, file, {
    upsert: false, contentType: file.type,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("contribution-media").getPublicUrl(path);
  return data.publicUrl;
}

export async function createContribution(input: {
  user_id: string;
  title: string;
  category: string;
  testimony?: string;
  year?: number;
  victim_count?: number;
  location_name?: string;
  lat?: number;
  lng?: number;
  media_urls?: string[];
}) {
  const { data, error } = await supabase
    .from("contributions")
    .insert({ ...input, status: "approved" })
    .select()
    .single();
  if (error) throw error;
  return data as Contribution;
}

export async function setContributionVerified(id: string, verified: boolean) {
  const { error } = await supabase.from("contributions").update({ verified }).eq("id", id);
  if (error) throw error;
}
