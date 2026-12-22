"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

const MAP: Record<string, string> = { approve: "approved", reject: "rejected", suspend: "suspended", reactivate: "approved" };

export async function reviewAccount(decision: string, formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const status = MAP[decision];
  const id = String(formData.get("id"));
  if (!status || !id) return;
  await supabase.from("profiles").update({
    status,
    review_note: String(formData.get("note") || "").trim() || null,
    reviewed_at: new Date().toISOString(),
    reviewed_by: user.id,
  }).eq("id", id);
  revalidatePath("/admin", "layout");
  revalidatePath("/notifications");
  revalidatePath(`/admin/users/${id}`);
}
