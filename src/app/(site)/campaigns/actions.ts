"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireMe } from "@/lib/auth";
import { trackServer } from "@/lib/tracking";
import { NICHES, PLATFORMS, SERVICES } from "@/lib/i18n";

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
  if (!str(formData, "reward_details")) return { error: "needRewardDetails" };
  const fee = Number(str(formData, "fee_kwd"));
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
  const up = await supabase.from("campaigns").update({ status: "active" }).eq("id", id).select("id").single();
  if (up.error) return { error: up.error.message };
  const { error } = await supabase.from("campaign_invites").insert(ids.map((influencer_id) => ({ campaign_id: id, influencer_id })));
  if (error) return { error: error.message };
  revalidatePath("/dashboard");
  after(() => trackServer("campaign_created", { id: profile.id, email: profile.email, phone: profile.phone }, { value: { campaign_id: id, influencers: ids.length } }).then(() => undefined));
  return {};
}

/** Owner adds more influencers to a live campaign. */
export async function inviteMore(id: string, influencerIds: string[]) {
  const { supabase } = await requireMe();
  const { data: existing } = await supabase.from("campaign_invites").select("influencer_id").eq("campaign_id", id);
  const have = new Set((existing ?? []).map((r) => r.influencer_id));
  const rows = influencerIds.filter((x) => !have.has(x)).map((influencer_id) => ({ campaign_id: id, influencer_id }));
  if (rows.length) await supabase.from("campaign_invites").insert(rows);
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
