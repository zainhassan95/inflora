"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type NewPasswordState = { error?: string } | undefined;

export async function setNewPassword(_: NewPasswordState, formData: FormData): Promise<NewPasswordState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { error: "short" };
  if (password !== String(formData.get("confirm") ?? "")) return { error: "match" };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "expired" };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: /different|same/i.test(error.message) ? "same" : "failed" };
  const { data: p } = await supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  redirect(p?.is_admin ? "/admin" : "/dashboard");
}
