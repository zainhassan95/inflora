"use server";
import { tidyCountry } from "@/lib/tidy";
import { after } from "next/server";
import { changedFields, notifyProfileEdit } from "@/lib/profile-notify";
import { redirect } from "next/navigation";
import { requireMe, uploadMedia } from "@/lib/auth";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function saveBrand(formData: FormData) {
  const { supabase, user, profile } = await requireMe();
  if (profile.role !== "business") redirect("/dashboard");
  const fail = (m: string) => redirect(`/onboarding/business?error=${encodeURIComponent(m)}`);
  const id = str(formData, "id");
  const { data: before } = id ? await supabase.from("brands").select("name, logo_url, business_type, instagram, website, phone, address, branches, country").eq("id", id).eq("owner_id", user.id).maybeSingle() : { data: null };
  let logo_url: string | null = str(formData, "logo_current") || null;
  try {
    logo_url = (await uploadMedia(supabase, user.id, formData.get("logo"), "logo")) ?? logo_url;
  } catch (e) {
    fail((e as Error).message);
  }
  const row = {
    owner_id: user.id,
    name: str(formData, "name"),
    logo_url,
    business_type: str(formData, "business_type") || null,
    instagram: str(formData, "instagram").replace(/^@/, "") || null,
    website: str(formData, "website") || null,
    phone: str(formData, "phone") || null,
    address: str(formData, "address") || null,
    branches: str(formData, "branches") || null,
    country: tidyCountry(str(formData, "country")),
  };
  if (!row.name) fail("Brand name is required");
  const { error } = id
    ? await supabase.from("brands").update(row).eq("id", id).eq("owner_id", user.id)
    : await supabase.from("brands").insert(row);
  if (error) fail(error.message);
  if (profile.status !== "incomplete") {
    const fields = before
      ? changedFields([["brand", before.name, row.name], ["photo", before.logo_url, row.logo_url], ["phone", before.phone, row.phone], ["socials", [before.instagram, before.website], [row.instagram, row.website]],
          ["brand", [before.business_type, before.address, before.branches, before.country], [row.business_type, row.address, row.branches, row.country]]])
      : (["brand"] as const).slice();
    after(() => notifyProfileEdit(user.id, row.name || profile.full_name || "", "business", fields));
  }
  redirect("/onboarding/business?saved=1");
}

export async function deleteBrand(formData: FormData) {
  const { supabase, user } = await requireMe();
  await supabase.from("brands").delete().eq("id", str(formData, "id")).eq("owner_id", user.id);
  redirect("/onboarding/business");
}

export async function submitBusiness() {
  const { supabase, user, profile } = await requireMe();
  const { count } = await supabase.from("brands").select("id", { count: "exact", head: true }).eq("owner_id", user.id);
  if (!count) redirect(`/onboarding/business?error=${encodeURIComponent("Add at least one brand")}`);
  if (profile.status === "incomplete" || profile.status === "rejected") {
    await supabase.from("profiles").update({ status: "pending" }).eq("id", user.id);
  }
  redirect("/dashboard");
}
