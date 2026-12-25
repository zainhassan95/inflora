"use server";
import { createClient } from "@/lib/supabase/server";

export type ResetState = { sent?: boolean; error?: string } | undefined;

export async function requestReset(_: ResetState, formData: FormData): Promise<ResetState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "email" };
  const supabase = await createClient();
  // Same answer whether or not the account exists, so the form can't be used to find accounts.
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error && /rate|seconds/i.test(error.message)) return { error: "wait" };
  return { sent: true };
}
