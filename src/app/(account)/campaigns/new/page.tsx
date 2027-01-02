import { getSettings } from "@/lib/settings";
import { readPackages } from "@/lib/site-media";
import { redirect } from "next/navigation";
import Link from "next/link";
import { requireMe } from "@/lib/auth";
import { getT, NICHES, PLATFORMS, SERVICES } from "@/lib/i18n";
import { BLOGGER_SELECT, type BloggerFull } from "@/components/BloggerCard";
import CampaignForm from "./CampaignForm";
import { influencerLabels } from "@/components/InfluencerCard";

export default async function NewCampaign({ searchParams }: { searchParams: Promise<{ package?: string }> }) {
  const { supabase, user, profile } = await requireMe();
  if (profile.role !== "business") redirect("/dashboard");
  const { t, lang } = await getT();
  if (profile.status !== "approved") {
    return (
      <div className="mx-auto max-w-xl space-y-4 text-center">
        <h1 className="h1">{t("newCampaign")}</h1>
        <p className="text-ink/70">{t("needApproval")}</p>
        <Link className="btn" href="/dashboard">{t("dashboard")}</Link>
      </div>
    );
  }
  const [{ data: brands }, { data: bloggers }] = await Promise.all([
    supabase.from("brands").select("id, name").eq("owner_id", user.id).order("created_at"),
    supabase.from("blogger_profiles").select(BLOGGER_SELECT).neq("user_id", user.id).limit(500),
  ]);
  const keys = [
    "step_basics", "country", "allCountries", "step_brief", "step_files", "step_when", "step_reward", "step_pick", "brandLabel", "campaignTitle", "campaignTitlePh", "platforms",
    "contentTypes", "deliverables", "deliverablesPh", "brief", "briefPh", "dos", "dosPh", "donts", "dontsPh", "hashtags", "hashtagsPh", "filesHint",
    "addFiles", "removeFile", "locationType", "lt_onsite", "lt_delivery", "lt_remote", "eventDate", "eventTime", "locationName", "locationNamePh",
    "locationAddress", "mapLink", "rewardType", "rw_voucher", "rw_gift_card", "rw_product", "rw_experience", "rw_service", "rw_other", "rewardHint", "needReward", "needRewardDetails", "rewardDetails", "rewardDetailsPh", "feeKwd",
    "pickHint", "pickInterestsFirst", "select", "selected", "selectedCount", "noMatches", "sendInvites", "publishing", "uploading", "needInfluencer",
    "needTitle", "needBrief", "needApproval", "followers", "gender", "female", "male", "minFollowers", "newCampaign", "error", "sec_niche",
    "step_package", "packageHint", "pkgInfluencers", "chosenOf", "needPackage", "needExact", "packageFull", "notEnoughMatches", "kd",
  ];
  const packages = readPackages(await getSettings());
  const want = Number((await searchParams).package);
  const dict = Object.fromEntries(keys.map((k) => [k, t(k)]));
  const label = (k: string) => t(k);
  return (
    <CampaignForm
      t={dict}
      L={influencerLabels(t, NICHES, PLATFORMS, SERVICES)}
      lang={lang}
      packages={packages.map((p) => ({ n: p.n, price: p.price }))}
      initialPackage={packages.some((p) => p.n === want) ? want : 0}
      brands={brands ?? []}
      bloggers={(bloggers ?? []) as BloggerFull[]}
      niches={NICHES.map((k) => ({ key: k, label: label(`n_${k}`) }))}
      platforms={PLATFORMS.map((k) => ({ key: k, label: label(`p_${k}`) }))}
      services={SERVICES.map((k) => ({ key: k, label: label(`s_${k}`) }))}
    />
  );
}
