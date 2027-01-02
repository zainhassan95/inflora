"use server";
import { tidyCountry } from "@/lib/tidy";
import { sendInviteEmails } from "@/lib/invite-email";
import { cleanHandle } from "@/lib/handle";
import { tidyArea, tidyNationality } from "@/lib/tidy";
import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { sendApprovedEmail } from "@/lib/emails";
import { redirect } from "next/navigation";
import { isSuper, requireAdmin, uploadMedia } from "@/lib/auth";
import { NICHES, PLATFORMS, SERVICES } from "@/lib/i18n";
import { getAdminClient } from "@/lib/supabase/admin";
import { SETTING_KEYS, SETTINGS_TAG } from "@/lib/settings";

type Sb = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const orNull = (f: FormData, k: string) => str(f, k) || null;
const num = (f: FormData, k: string) => {
  const v = str(f, k);
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const STATUSES = ["incomplete", "pending", "approved", "rejected", "suspended"];

async function log(supabase: Sb, adminId: string, action: string, target_type: string, target_id: string, details: Record<string, unknown> = {}) {
  await supabase.from("admin_log").insert({ admin_id: adminId, action, target_type, target_id, details });
}

/** Go back to the page with a "saved" or error banner. */
function done(path: string, error?: string): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}${error ? `error=${encodeURIComponent(error)}` : "saved=1"}`);
}

/* ---------------- Accounts ---------------- */

export async function updateAccount(id: string, formData: FormData) {
  const { supabase, user, profile } = await requireAdmin();
  const path = `/admin/users/${id}`;
  const status = str(formData, "status");
  const { data: cur } = await supabase.from("profiles").select("is_admin").eq("id", id).single();
  const makeAdmin = isSuper(profile) ? formData.get("is_admin") === "on" : !!cur?.is_admin;
  if (id === user.id && !makeAdmin) done(path, "You can't remove your own admin access.");
  if (id === user.id && status !== "approved") done(path, "You can't change your own status.");

  const patch: Record<string, unknown> = {
    full_name: orNull(formData, "full_name"),
    phone: orNull(formData, "phone"),
    ...(isSuper(profile) && { is_admin: makeAdmin, staff_level: makeAdmin ? (cur?.is_admin ? undefined : "staff") : null }),
    review_note: orNull(formData, "review_note"),
  };
  if (STATUSES.includes(status)) Object.assign(patch, { status, reviewed_at: new Date().toISOString(), reviewed_by: user.id });

  const email = str(formData, "email").toLowerCase();
  const { data: before } = await supabase.from("profiles").select("email, status, full_name, role").eq("id", id).single();
  if (email && before && email !== before.email) {
    const admin = getAdminClient();
    if (!admin) done(path, "Changing the email needs the server key (SUPABASE_SERVICE_ROLE_KEY).");
    const { error } = await admin.auth.admin.updateUserById(id, { email, email_confirm: true });
    if (error) done(path, error.message);
    patch.email = email;
  }
  const { error } = await supabase.from("profiles").update(patch).eq("id", id);
  if (error) done(path, error.message);
  if (patch.status === "approved" && before && before.status !== "approved") {
    const to = (patch.email as string | undefined) ?? before.email;
    if (to) after(() => sendApprovedEmail({ id, email: to, name: (patch.full_name as string | null) ?? before.full_name, role: before.role }));
  }
  await log(supabase, user.id, "update_account", "profile", id, patch);
  revalidatePath("/admin", "layout");
  done(path);
}

export async function deleteAccount(id: string, formData: FormData) {
  return removeAccount(id, `/admin/users/${id}`, (email) => str(formData, "confirm").toLowerCase() === email.toLowerCase());
}

/** Delete from the influencer or owner list (the browser already asked to confirm). */
export async function quickDeleteAccount(id: string) {
  const { data: p } = await (await requireAdmin()).supabase.from("profiles").select("role").eq("id", id).single();
  return removeAccount(id, p?.role === "blogger" ? "/admin/influencers" : "/admin/businesses", () => true);
}

async function removeAccount(id: string, path: string, confirmed: (email: string) => boolean) {
  const { supabase, user, profile } = await requireAdmin();
  if (!isSuper(profile)) done(path, "Only the owner can delete accounts.");
  if (id === user.id) done(path, "You can't delete your own account.");
  const { data: p } = await supabase.from("profiles").select("email, role, full_name, is_admin").eq("id", id).single();
  if (!p || !p.email) done(path, "Account not found.");
  if (p!.is_admin) done(path, "Staff accounts are removed from the Staff page.");
  if (!confirmed(p!.email!)) done(path, "Type the account's email exactly to confirm.");
  const admin = getAdminClient();
  if (!admin) done(path, "Deleting accounts needs the server key (SUPABASE_SERVICE_ROLE_KEY).");
  // Remove the account's photos and logos, then the account (its profile, brands, campaigns and invites go with it).
  const { data: files } = await admin.storage.from("media").list(id, { limit: 1000 });
  if (files?.length) await admin.storage.from("media").remove(files.map((f) => `${id}/${f.name}`));
  const { data: camps } = await admin.from("campaigns").select("id").eq("owner_id", id);
  for (const c of camps ?? []) {
    const { data: cf } = await admin.storage.from("campaign-files").list(c.id, { limit: 1000 });
    if (cf?.length) await admin.storage.from("campaign-files").remove(cf.map((f) => `${c.id}/${f.name}`));
  }
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) done(path, error.message);
  await log(supabase, user.id, "delete_account", "profile", id, { email: p!.email, role: p!.role, name: p!.full_name });
  revalidateTag("influencers");
  revalidatePath("/admin", "layout");
  redirect(p!.role === "blogger" ? "/admin/influencers?saved=1" : "/admin/businesses?saved=1");
}

/* ---------------- Influencers ---------------- */

export async function updateInfluencer(id: string, formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/users/${id}`;
  let avatar: string | null = null;
  try {
    avatar = await uploadMedia(supabase, id, formData.get("avatar"), "avatar");
  } catch (e) {
    done(path, (e as Error).message);
  }
  const profile: Record<string, unknown> = {
    display_name: str(formData, "display_name") || "—",
    bio: orNull(formData, "bio"),
    age: num(formData, "age"),
    gender: orNull(formData, "gender"),
    nationality: tidyNationality(orNull(formData, "nationality")),
    country: orNull(formData, "country"),
    area: tidyArea(orNull(formData, "area")),
    niches: formData.getAll("niches").map(String).filter((n) => (NICHES as readonly string[]).includes(n)),
    avg_views: num(formData, "avg_views"),
    engagement_rate: num(formData, "engagement_rate"),
    updated_at: new Date().toISOString(),
  };
  if (avatar) profile.avatar_url = avatar;
  if (formData.get("remove_avatar") === "on" && !avatar) profile.avatar_url = null;
  // Server key: contact columns are hidden from signed-in users (0010), and an upsert needs to read them.
  const db = getAdminClient() ?? supabase;
  const { error } = await db.from("blogger_profiles").upsert({ user_id: id, ...profile });
  if (error) done(path, error.message);

  // Social accounts: an empty handle removes that platform.
  for (const pf of PLATFORMS) {
    const handle = cleanHandle(str(formData, `h_${pf}`));
    if (!handle) {
      await db.from("blogger_socials").delete().eq("user_id", id).eq("platform", pf);
      continue;
    }
    const r = await db.from("blogger_socials").upsert(
      { user_id: id, platform: pf, handle, url: orNull(formData, `u_${pf}`), followers: num(formData, `f_${pf}`) ?? 0 },
      { onConflict: "user_id,platform" },
    );
    if (r.error) done(path, r.error.message);
  }
  await log(supabase, user.id, "update_influencer", "profile", id, { display_name: profile.display_name });
  revalidatePath("/admin", "layout");
  revalidatePath("/bloggers", "layout");
  done(path);
}

/* ---------------- Businesses: brands ---------------- */

export async function saveBrand(ownerId: string, brandId: string | null, formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/users/${ownerId}`;
  const name = str(formData, "name");
  if (!name) done(path, "Brand name is required.");
  let logo: string | null = null;
  try {
    logo = await uploadMedia(supabase, ownerId, formData.get("logo"), "logo");
  } catch (e) {
    done(path, (e as Error).message);
  }
  const row: Record<string, unknown> = {
    owner_id: ownerId, name,
    business_type: orNull(formData, "business_type"),
    instagram: orNull(formData, "instagram")?.replace(/^@/, "") ?? null,
    website: orNull(formData, "website"),
    phone: orNull(formData, "phone"),
    address: orNull(formData, "address"),
    branches: orNull(formData, "branches"),
    country: tidyCountry(orNull(formData, "country")),
  };
  if (logo) row.logo_url = logo;
  const r = brandId ? await supabase.from("brands").update(row).eq("id", brandId) : await supabase.from("brands").insert(row);
  if (r.error) done(path, r.error.message);
  await log(supabase, user.id, brandId ? "update_brand" : "add_brand", "brand", brandId ?? ownerId, { name });
  revalidatePath(path);
  done(path);
}

export async function deleteBrand(ownerId: string, brandId: string) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/users/${ownerId}`;
  const { count } = await supabase.from("campaigns").select("id", { count: "exact", head: true }).eq("brand_id", brandId);
  if (count) done(path, "This brand has campaigns. Delete or move its campaigns first.");
  const { error } = await supabase.from("brands").delete().eq("id", brandId);
  if (error) done(path, error.message);
  await log(supabase, user.id, "delete_brand", "brand", brandId);
  revalidatePath(path);
  done(path);
}

/* ---------------- Campaigns ---------------- */

export async function updateCampaign(id: string, formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/campaigns/${id}`;
  const pick = (k: string, allowed: readonly string[]) => formData.getAll(k).map(String).filter((x) => allowed.includes(x));
  const choose = (k: string, allowed: string[], fallback: string) => (allowed.includes(str(formData, k)) ? str(formData, k) : fallback);
  const patch = {
    title: str(formData, "title") || "—",
    brand_id: str(formData, "brand_id"),
    status: choose("status", ["draft", "pending_review", "active", "rejected", "completed", "cancelled"], "active"),
    niches: pick("niches", NICHES),
    platforms: pick("platforms", PLATFORMS),
    content_types: pick("content_types", SERVICES),
    deliverables: orNull(formData, "deliverables"),
    brief: orNull(formData, "brief"),
    dos: orNull(formData, "dos"),
    donts: orNull(formData, "donts"),
    hashtags: orNull(formData, "hashtags"),
    reward_type: choose("reward_type", ["voucher", "gift_card", "product", "experience", "service", "other"], "other"),
    reward_details: orNull(formData, "reward_details"),
    fee_kwd: num(formData, "fee_kwd"),
    location_type: choose("location_type", ["onsite", "delivery", "remote"], "onsite"),
    event_date: orNull(formData, "event_date"),
    event_time: orNull(formData, "event_time"),
    location_name: orNull(formData, "location_name"),
    location_address: orNull(formData, "location_address"),
    location_map_url: /^https?:\/\//.test(str(formData, "location_map_url")) ? str(formData, "location_map_url") : null,
  };
  const { error } = await supabase.from("campaigns").update(patch).eq("id", id);
  if (error) done(path, error.message);
  await log(supabase, user.id, "update_campaign", "campaign", id, { title: patch.title, status: patch.status });
  revalidatePath("/admin", "layout");
  revalidatePath(`/campaigns/${id}`);
  done(path);
}

export async function setInviteStatus(campaignId: string, inviteId: string, status: string) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/campaigns/${campaignId}`;
  if (!["pending", "accepted", "declined", "cancelled"].includes(status)) done(path, "Unknown status");
  const { error } = await supabase.from("campaign_invites")
    .update({ status, responded_at: status === "accepted" || status === "declined" ? new Date().toISOString() : null }).eq("id", inviteId);
  if (error) done(path, error.message);
  await log(supabase, user.id, "set_invite_status", "invite", inviteId, { status });
  revalidatePath(path);
  done(path);
}

export async function deleteInvite(campaignId: string, inviteId: string) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/campaigns/${campaignId}`;
  const { error } = await supabase.from("campaign_invites").delete().eq("id", inviteId).eq("campaign_id", campaignId);
  if (error) done(path, error.message);
  await log(supabase, user.id, "delete_invite", "invite", inviteId);
  revalidatePath(path);
  done(path);
}

export async function addInvites(campaignId: string, formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/campaigns/${campaignId}`;
  const ids = formData.getAll("influencer").map(String).filter(Boolean);
  if (!ids.length) done(path, "Choose at least one influencer.");
  const { error } = await supabase.from("campaign_invites").insert(ids.map((influencer_id) => ({ campaign_id: campaignId, influencer_id })));
  if (error) done(path, error.message);
  after(() => sendInviteEmails(campaignId, ids).then(() => undefined));
  await log(supabase, user.id, "add_invites", "campaign", campaignId, { count: ids.length });
  revalidatePath(path);
  done(path);
}

export async function deleteCampaignFile(campaignId: string, fileId: string) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/campaigns/${campaignId}`;
  const { data: f } = await supabase.from("campaign_files").select("path, name").eq("id", fileId).single();
  if (f) {
    await supabase.storage.from("campaign-files").remove([f.path]);
    await supabase.from("campaign_files").delete().eq("id", fileId);
    await log(supabase, user.id, "delete_campaign_file", "campaign", campaignId, { name: f.name });
  }
  revalidatePath(path);
  done(path);
}

export async function deleteCampaign(id: string, formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const path = `/admin/campaigns/${id}`;
  if (str(formData, "confirm") !== "DELETE") done(path, "Type DELETE to confirm.");
  const { data: c } = await supabase.from("campaigns").select("title").eq("id", id).single();
  const { data: files } = await supabase.from("campaign_files").select("path").eq("campaign_id", id);
  if (files?.length) await supabase.storage.from("campaign-files").remove(files.map((f) => f.path));
  const { error } = await supabase.from("campaigns").delete().eq("id", id);
  if (error) done(path, error.message);
  await log(supabase, user.id, "delete_campaign", "campaign", id, { title: c?.title });
  revalidatePath("/admin", "layout");
  redirect("/admin/campaigns?saved=1");
}

/* ---------------- Site settings ---------------- */

export async function saveSettings(formData: FormData) {
  const { supabase, user, profile } = await requireAdmin();
  if (!isSuper(profile)) done("/admin/settings", "Only the owner can change site settings.");
  // Only the fields on the submitted form change; the rest (e.g. tracking IDs) stay as they are.
  const rows = SETTING_KEYS.filter((key) => formData.has(key)).map((key) => ({ key, value: str(formData, key), updated_at: new Date().toISOString(), updated_by: user.id }));
  const { error } = await supabase.from("site_settings").upsert(rows);
  revalidateTag(SETTINGS_TAG);
  if (error) done("/admin/settings", error.message);
  await log(supabase, user.id, "update_settings", "settings", "site", Object.fromEntries(rows.map((r) => [r.key, r.value])));
  revalidatePath("/", "layout");
  done("/admin/settings");
}

/* ---------- Campaign review: invitations go out only after approval ---------- */
export async function approveCampaign(id: string) {
  const { supabase } = await requireAdmin();
  const { data: c } = await supabase.from("campaigns").select("id, title, owner_id, status, selected_influencers").eq("id", id).single();
  if (!c || c.status !== "pending_review") redirect(`/admin/campaigns/${id}?error=${encodeURIComponent("هذه الحملة ليست بانتظار المراجعة.")}`);
  // Only influencers who are still approved can be invited
  const { data: ok } = await supabase.from("profiles").select("id").in("id", c.selected_influencers ?? []).eq("role", "blogger").eq("status", "approved");
  const ids = (ok ?? []).map((r) => r.id);
  const up = await supabase.from("campaigns").update({ status: "active", review_note: null, reviewed_at: new Date().toISOString() }).eq("id", id);
  if (up.error) redirect(`/admin/campaigns/${id}?error=${encodeURIComponent(up.error.message)}`);
  if (ids.length) {
    const { error } = await supabase.from("campaign_invites").insert(ids.map((influencer_id) => ({ campaign_id: id, influencer_id })));
    if (error) {
      await supabase.from("campaigns").update({ status: "pending_review", reviewed_at: null }).eq("id", id);
      redirect(`/admin/campaigns/${id}?error=${encodeURIComponent(error.message)}`);
    }
  }
  await getAdminClient()?.from("notifications").insert({ user_id: c.owner_id, type: "campaign_approved", data: { campaign_id: id, campaign: c.title, count: String(ids.length) } });
  after(() => sendInviteEmails(id, ids).then(() => undefined));
  revalidatePath("/admin", "layout");
  revalidatePath(`/campaigns/${id}`);
  revalidatePath("/dashboard");
  redirect(`/admin/campaigns/${id}?saved=approved`);
}

export async function rejectCampaign(id: string, formData: FormData) {
  const { supabase } = await requireAdmin();
  const note = str(formData, "note").slice(0, 500) || null;
  const { data: c } = await supabase.from("campaigns").select("title, owner_id, status").eq("id", id).single();
  if (!c || c.status !== "pending_review") redirect(`/admin/campaigns/${id}?error=${encodeURIComponent("هذه الحملة ليست بانتظار المراجعة.")}`);
  await supabase.from("campaigns").update({ status: "rejected", review_note: note, reviewed_at: new Date().toISOString() }).eq("id", id);
  await getAdminClient()?.from("notifications").insert({ user_id: c.owner_id, type: "campaign_rejected", data: { campaign_id: id, campaign: c.title, note: note ?? "" } });
  revalidatePath("/admin", "layout");
  revalidatePath(`/campaigns/${id}`);
  revalidatePath("/dashboard");
  redirect(`/admin/campaigns/${id}?saved=rejected`);
}
