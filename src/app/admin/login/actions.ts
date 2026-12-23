"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminLoginState = { error?: "wrong" | "noAccess" } | undefined;

/** Sign in to the back office. Accounts that aren't approved staff are signed out again. */
export async function adminLogin(_: AdminLoginState, formData: FormData): Promise<AdminLoginState> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") || "").trim(),
    password: String(formData.get("password") || ""),
  });
  if (error || !data.user) return { error: "wrong" };
  const { data: p } = await supabase.from("profiles").select("role, is_admin, status").eq("id", data.user.id).maybeSingle();
  if (!p || p.status !== "approved" || !(p.role === "admin" || p.is_admin)) {
    await supabase.auth.signOut();
    return { error: "noAccess" };
  }
  redirect("/admin");
}
