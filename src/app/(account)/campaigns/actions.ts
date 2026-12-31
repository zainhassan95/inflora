"use server";
import { sendInviteEmails } from "@/lib/invite-email";
import { getAdminClient } from "@/lib/supabase/admin";
import { sendCampaignReviewEmail } from "@/lib/emails";
import { getSettings } from "@/lib/settings";
import { readPackages } from "@/lib/site-media";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireMe } from "@/lib/auth";
import { trackServer } from "@/lib/tracking";
import { NICHES, PLATFORMS, SERVICES, getLang } from "@/lib/i18n";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const pick = (f: FormData, k: string, allowed: readonly string[]) => f.getAll(k).map(String).filter((x) => allowed.includes(x));

export type CreateResult = { id?: string; error?: string };

/** Step 1: save the campaign as a draft (files are uploaded next, straight from the browser). */
export async function createCampaign(formData: FormData): Promise<CreateResult> {
  const { supabase, user, profile } = await requireMe();
  if (profile.role !== "business" || profile.status !== "approved") return { error: "needApproval" };
  const title = str(formData, "title");
  if (!title) return { error: "needTitle" };
  if (!str(formData, "brief")) return { error: "needBrief" };
  // What the influencers get is required: a reward type and its details
  if (!["voucher", "gift_card", "product", "experience", "service", "other"].includes(str(formData, "reward_type"))) return { error: "needReward" };
  if (!str(formData, "reward_details")) return { error: "needRewardDetails" };
  const fee = Number(str(formData, "fee_kwd"));
  // The package decides how many influencers the campaign must invite
  const size = Number(str(formData, "package_size"));
  if (!readPackages(await getSettings()).some((p) => p.n === size)) return { error: "needPackage" };
  const row = {
    owner_id: user.id,
    brand_id: str(formData, "brand_id"),
    title,
    niches: pick(formData, "niches", NICHES),
    platforms: pick(formData, "platforms", PLATFORMS),
    content_types: pick(formData, "content_types", SERVICES),
    deliverables: str(formData, "deliverables") || null,
    brief: str(formData, "brief"),
    dos: str(formData, "dos") || null,
    donts: str(formData, "donts") || null,
    hashtags: str(formData, "hashtags") || null,
    reward_type: ["voucher", "gift_card", "product", "experience", "service", "other"].includes(str(formData, "reward_type")) ? str(formData, "reward_type") : "other",
    reward_details: str(formData, "reward_details") || null,
    fee_kwd: str(formData, "fee_kwd") && !isNaN(fee) && fee >= 0 ? fee : null,
    location_type: ["onsite", "delivery", "remote"].includes(str(formData, "location_type")) ? str(formData, "location_type") : "onsite",
    event_date: str(formData, "event_date") || null,
    event_time: str(formData, "event_time") || null,
    location_name: str(formData, "location_name") || null,
    location_address: str(formData, "location_address") || null,
    location_map_url: /^https?:\/\//.test(str(formData, "location_map_url")) ? str(formData, "location_map_url") : null,
    status: "draft",
    package_size: size,
  };
  const { data, error } = await supabase.from("campaigns").insert(row).select("id").single();
  if (error) return { error: error.message };
  return { id: data.id };
}

/** Step 2: publish the campaign and invite the chosen influencers (each gets a notification). */
export async function publishCampaign(id: string, influencerIds: string[]): Promise<{ error?: string }> {
  const { supabase, profile } = await requireMe();
  const ids = [...new Set(influencerIds)].slice(0, 200);
  if (!ids.length) return { error: "needInfluencer" };
  const { data: camp } = await supabase.from("campaigns").select("package_size, title, brands(name)").eq("id", id).single();
  if (camp?.package_size && ids.length !== camp.package_size) return { error: "needExact" };
  // Not sent yet: the Inflora team reviews the campaign first, and the invitations go out when an admin approves it.
  const up = await supabase.from("campaigns").update({ status: "pending_review", selected_influencers: ids }).eq("id", id).select("id").single();
  if (up.error) return { error: up.error.message };
  revalidatePath("/dashboard");
  const brand = (camp?.brands as { name?: string } | null)?.name ?? "";
  after(async () => {
    const db = getAdminClient();
    if (!db) return;
    const { data: admins } = await db.from("profiles").select("id").eq("status", "approved").or("role.eq.admin,is_admin.eq.true");
    if (admins?.length) await db.from("notifications").insert(admins.map((a) => ({ user_id: a.id, type: "campaign_review", data: { campaign_id: id, campaign: camp?.title ?? "", brand, count: String(ids.length) } })));
    await sendCampaignReviewEmail({ id, title: camp?.title ?? "", brand, owner: profile.full_name ?? "", phone: profile.phone ?? "", count: ids.length });
  });
  after(() => trackServer("campaign_created", { id: profile.id, email: profile.email, phone: profile.phone }, { value: { campaign_id: id, influencers: ids.length } }).then(() => undefined));
  return {};
}

/** Owner adds more influencers to a live campaign. */
export async function inviteMore(id: string, influencerIds: string[]) {
  const { supabase } = await requireMe();
  const [{ data: existing }, { data: camp }] = await Promise.all([
    supabase.from("campaign_invites").select("influencer_id, status").eq("campaign_id", id),
    supabase.from("campaigns").select("package_size").eq("id", id).single(),
  ]);
  const have = new Set((existing ?? []).map((r) => r.influencer_id));
  // Within the package: only replace influencers who declined or were cancelled
  const active = (existing ?? []).filter((r) => r.status === "pending" || r.status === "accepted").length;
  const room = camp?.package_size ? Math.max(0, camp.package_size - active) : Infinity;
  const rows = influencerIds.filter((x) => !have.has(x)).slice(0, room).map((influencer_id) => ({ campaign_id: id, influencer_id }));
  if (rows.length) {
    const { error } = await supabase.from("campaign_invites").insert(rows);
    if (!error) after(() => sendInviteEmails(id, rows.map((r) => r.influencer_id)).then(() => undefined));
  }
  revalidatePath(`/campaigns/${id}`);
}

export async function respondInvite(inviteId: string, accept: boolean) {
  const { supabase } = await requireMe();
  await supabase.from("campaign_invites").update({ status: accept ? "accepted" : "declined" }).eq("id", inviteId);
  revalidatePath("/dashboard");
  revalidatePath("/campaigns", "layout");
}

export async function cancelInvite(inviteId: string) {
  const { supabase } = await requireMe();
  await supabase.from("campaign_invites").update({ status: "cancelled" }).eq("id", inviteId);
  revalidatePath("/campaigns", "layout");
}

/* ---------- Content the influencer posted ---------- */
const MEDIA = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;

export async function submitContent(inviteId: string, formData: FormData): Promise<{ error?: string; ok?: boolean }> {
  const { supabase, user } = await requireMe();
  const ar = (await getLang()) === "ar";
  const links = String(formData.get("links") ?? "").split(/\s+/).map((l) => l.trim()).filter(Boolean);
  if (links.some((l) => !/^https?:\/\/[^\s<>"']+$/i.test(l))) return { error: ar ? "كل رابط لازم يبدأ بـ https://" : "Each link must start with https://" };
  let files: string[] = [];
  try { files = JSON.parse(String(formData.get("files") || "[]")); } catch { files = []; }
  // Only files this influencer uploaded to our storage.
  if (!Array.isArray(files) || files.some((f) => typeof f !== "string" || !f.startsWith(`${MEDIA}${user.id}/`))) return { error: ar ? "ارفع الملفات من جديد." : "Please upload the files again." };
  if (!links.length && !files.length) return { error: ar ? "أضف رابط منشورك أو ارفع صورة أو فيديو." : "Add a link to your post or upload a photo or video." };
  if (links.length + files.length > 20) return { error: ar ? "الحد 20 رابطاً وملفاً." : "Up to 20 links and files." };
  const { data: inv } = await supabase.from("campaign_invites").select("campaign_id").eq("id", inviteId).single();
  const { error } = await supabase.from("campaign_submissions").insert({
    invite_id: inviteId, links, files, note: String(formData.get("note") ?? "").trim().slice(0, 1000) || null,
    campaign_id: inv?.campaign_id, influencer_id: user.id, owner_id: user.id, // replaced by the database from the invite
  });
  if (error) return { error: ar ? "ما قدرنا نرسل المحتوى. تأكد أنك قبلت الدعوة." : "Couldn't send the content. Make sure you accepted the invitation." };
  revalidatePath("/campaigns", "layout");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function reviewSubmission(id: string, decision: "approved" | "changes_requested", formData: FormData) {
  const { supabase } = await requireMe();
  const feedback = String(formData.get("feedback") ?? "").trim().slice(0, 1000) || null;
  await supabase.from("campaign_submissions").update({ status: decision, feedback }).eq("id", id);
  revalidatePath("/campaigns", "layout");
  revalidatePath("/dashboard");
}
