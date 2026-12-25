"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sendApprovedEmail } from "@/lib/emails";
import { requireAdmin } from "@/lib/auth";

const MAP: Record<string, string> = { approve: "approved", reject: "rejected", suspend: "suspended", reactivate: "approved" };

export async function reviewAccount(decision: string, formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const status = MAP[decision];
  const id = String(formData.get("id"));
  if (!status || !id) return;
  const { data: before } = await supabase.from("profiles").select("status, email, full_name, role").eq("id", id).single();
  const { error } = await supabase.from("profiles").update({
    status,
    review_note: String(formData.get("note") || "").trim() || null,
    reviewed_at: new Date().toISOString(),
    reviewed_by: user.id,
  }).eq("id", id);
  // Email the person when their account becomes approved (sent after the page responds).
  if (!error && status === "approved" && before && before.status !== "approved" && before.email) {
    after(() => sendApprovedEmail({ id, email: before.email!, name: before.full_name, role: before.role }));
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/notifications");
  revalidatePath(`/admin/users/${id}`);
}
