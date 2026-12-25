"use server";
import { revalidatePath } from "next/cache";
import { requireMe } from "@/lib/auth";
import { getAdminClient } from "@/lib/supabase/admin";
import { TERMS_VERSION } from "@/lib/terms";

/** An existing account agrees to the Terms and Conditions once. */
export async function acceptTerms(formData: FormData) {
  if (formData.get("terms") !== "yes") return;
  const { supabase, profile } = await requireMe();
  const db = getAdminClient() ?? supabase;
  await db.from("profiles").update({ terms_accepted_at: new Date().toISOString(), terms_version: TERMS_VERSION }).eq("id", profile.id);
  revalidatePath("/", "layout");
}
