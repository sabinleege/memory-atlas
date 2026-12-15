import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const CONNECTION_OPTIONS = [
  "Survivor",
  "Person persecuted during the genocide",
  "Perpetrator of genocide",
  "Family member or descendant",
  "Witness",
  "Rescuer",
  "Former refugee or returnee",
  "RPF demobilised",
  "Researcher or historian",
  "Student or educator",
  "Journalist or media professional",
  "Memorial or archive worker",
  "Community or religious leader",
  "Health or healing professional",
  "Explorer or visitor",
  "Other",
  "Prefer not to say",
] as const;

export interface AccountDetailsFormState {
  phone: string;
  connection_to_genocide: string;
  age: string;
  current_location: string;
}

export const emptyAccountDetails: AccountDetailsFormState = {
  phone: "",
  connection_to_genocide: "",
  age: "",
  current_location: "",
};

export const accountDetailsSchema = z.object({
  phone: z.string().trim().max(30, "Telephone number must be 30 characters or fewer").refine(
    (value) => !value || /^[+0-9()\s.-]+$/.test(value),
    "Use only numbers and telephone symbols",
  ),
  connection_to_genocide: z.string().trim().min(1, "Choose the option that best describes you").max(100),
  age: z.string().trim().min(1, "Enter your age").refine((value) => /^\d{1,3}$/.test(value), "Enter a valid age").refine(
    (value) => Number(value) >= 0 && Number(value) <= 120,
    "Age must be between 0 and 120",
  ),
  current_location: z.string().trim().min(1, "Enter where you currently live").max(160, "Location must be 160 characters or fewer"),
});

export interface AccountDetailsInput {
  phone: string | null;
  connection_to_genocide: string;
  age: number;
  current_location: string;
}

export function parseAccountDetails(value: AccountDetailsFormState) {
  const parsed = accountDetailsSchema.safeParse(value);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your answers" } as const;
  return {
    data: {
      phone: parsed.data.phone || null,
      connection_to_genocide: parsed.data.connection_to_genocide,
      age: Number(parsed.data.age),
      current_location: parsed.data.current_location,
    } satisfies AccountDetailsInput,
  } as const;
}

export async function loadAccountDetails(userId: string): Promise<AccountDetailsFormState | null> {
  const { data, error } = await supabase.from("account_details").select("phone,connection_to_genocide,age,current_location").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    phone: data.phone ?? "",
    connection_to_genocide: data.connection_to_genocide ?? "",
    age: data.age == null ? "" : String(data.age),
    current_location: data.current_location ?? "",
  };
}

export async function saveAccountDetails(userId: string, details: AccountDetailsInput) {
  const { error } = await supabase.from("account_details").upsert({ user_id: userId, ...details }, { onConflict: "user_id" });
  if (error) throw error;
}
