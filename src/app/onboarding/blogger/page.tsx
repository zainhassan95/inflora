import { redirect } from "next/navigation";
import { requireMe } from "@/lib/auth";
import { getT, NICHES, PLATFORMS, SERVICES } from "@/lib/i18n";
import { BLOGGER_SELECT, type BloggerFull } from "@/components/BloggerCard";
import SubmitButton from "@/components/SubmitButton";
import { saveBlogger } from "./actions";

export default async function BloggerOnboarding({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { supabase, user, profile } = await requireMe();
  if (profile.role !== "blogger") redirect("/dashboard");
  const { t } = await getT();
  const sp = await searchParams;
  const { data } = await supabase.from("blogger_profiles").select(BLOGGER_SELECT).eq("user_id", user.id).maybeSingle();
  const b = data as BloggerFull | null;
  const social = (p: string) => b?.blogger_socials.find((s) => s.platform === p);
  const price = (s: string) => b?.blogger_services.find((x) => x.service === s)?.price_kwd;
  const canSubmit = profile.status === "incomplete" || profile.status === "rejected";

  return (
    <form action={saveBlogger} className="mx-auto max-w-3xl space-y-6">
      <h1 className="h1">{t("bloggerProfile")}</h1>
      {sp.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{t("error")}: {sp.error}</p>}
      {sp.saved && <p className="rounded-lg bg-emerald-50 p-3 text-sm">{t("saved")}</p>}

      <section className="card space-y-4">
        <h2 className="h2">{t("sec_personal")}</h2>
        <div className="flex items-center gap-4">
          {b?.avatar_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.avatar_url} alt="" className="h-16 w-16 rounded-full object-cover" />
          )}
          <div className="flex-1">
            <label className="label">{t("photo")}</label>
            <input type="file" name="avatar" accept="image/*" className="text-sm" />
            <input type="hidden" name="avatar_current" value={b?.avatar_url ?? ""} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{t("fullName")}</label><input className="input" name="full_name" defaultValue={profile.full_name ?? ""} /></div>
          <div><label className="label">{t("displayName")} *</label><input className="input" name="display_name" required defaultValue={b?.display_name ?? profile.full_name ?? ""} /></div>
          <div><label className="label">{t("phone")}</label><input className="input" name="phone" dir="ltr" defaultValue={profile.phone ?? ""} /></div>
          <div><label className="label">{t("age")}</label><input className="input" dir="ltr" type="number" min={13} max={99} name="age" defaultValue={b?.age ?? ""} /></div>
          <div>
            <label className="label">{t("gender")}</label>
            <select className="input" name="gender" defaultValue={b?.gender ?? ""}>
              <option value="">—</option><option value="female">{t("female")}</option><option value="male">{t("male")}</option>
            </select>
          </div>
          <div><label className="label">{t("nationality")}</label><input className="input" name="nationality" defaultValue={b?.nationality ?? ""} /></div>
          <div><label className="label">{t("country")}</label><input className="input" name="country" defaultValue={b?.country ?? "Kuwait"} /></div>
          <div><label className="label">{t("area")}</label><input className="input" name="area" defaultValue={b?.area ?? ""} /></div>
        </div>
        <div><label className="label">{t("bio")}</label><textarea className="input" name="bio" rows={3} defaultValue={b?.bio ?? ""} /></div>
      </section>

      <section className="card space-y-3">
        <h2 className="h2">{t("sec_socials")}</h2>
        {PLATFORMS.map((p) => (
          <div key={p} className="grid grid-cols-12 items-end gap-2">
            <div className="col-span-12 text-sm font-medium md:col-span-2">{t(`p_${p}`)}</div>
            <div className="col-span-6 md:col-span-3"><label className="text-xs text-black/60">{t("handle")}</label><input className="input" dir="ltr" name={`handle_${p}`} placeholder="@" defaultValue={social(p)?.handle ?? ""} /></div>
            <div className="col-span-6 md:col-span-2"><label className="text-xs text-black/60">{t("followers")}</label><input className="input" dir="ltr" type="number" min={0} name={`followers_${p}`} defaultValue={social(p)?.followers ?? ""} /></div>
            <div className="col-span-12 md:col-span-5"><label className="text-xs text-black/60">URL</label><input className="input" dir="ltr" type="url" name={`url_${p}`} placeholder="https://" defaultValue={social(p)?.url ?? ""} /></div>
          </div>
        ))}
      </section>

      <section className="card space-y-4">
        <h2 className="h2">{t("sec_performance")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{t("avgViews")}</label><input className="input" dir="ltr" type="number" min={0} name="avg_views" defaultValue={b?.avg_views ?? ""} /></div>
          <div><label className="label">{t("engagement")}</label><input className="input" dir="ltr" type="number" step="0.01" min={0} max={100} name="engagement_rate" defaultValue={b?.engagement_rate ?? ""} /></div>
        </div>
        <div><label className="label">{t("portfolio")}</label><textarea className="input" dir="ltr" rows={3} name="portfolio_links" defaultValue={b?.portfolio_links.join("\n") ?? ""} /></div>
      </section>

      <section className="card">
        <h2 className="h2">{t("sec_niche")}</h2>
        <div className="flex flex-wrap gap-2">
          {NICHES.map((n) => (
            <label key={n} className="chip cursor-pointer gap-1 has-[:checked]:border-black has-[:checked]:bg-[#e9e1d3]">
              <input type="checkbox" name="niches" value={n} defaultChecked={b?.niches.includes(n)} className="accent-black" />
              {t(`n_${n}`)}
            </label>
          ))}
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="h2">{t("sec_services")}</h2>
        <p className="text-xs text-black/60">{t("priceHint")}</p>
        <div className="grid gap-3 md:grid-cols-3">
          {SERVICES.map((s) => (
            <div key={s}><label className="label">{t(`s_${s}`)}</label><input className="input" dir="ltr" type="number" step="0.001" min={0} name={`price_${s}`} defaultValue={price(s) ?? ""} /></div>
          ))}
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="h2">{t("sec_participation")}</h2>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="accepts_paid" defaultChecked={b?.accepts_paid ?? true} className="accent-black" />{t("acceptsPaid")}</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="accepts_gifts" defaultChecked={b?.accepts_gifts ?? false} className="accent-black" />{t("acceptsGifts")}</label>
      </section>

      <div className="flex flex-wrap gap-3">
        <SubmitButton className="btn-outline" name="intent" value="save" pendingText={t("saving")}>{t("save")}</SubmitButton>
        {canSubmit && <SubmitButton name="intent" value="submit" pendingText={t("sending")}>{t("saveSubmit")}</SubmitButton>}
      </div>
    </form>
  );
}
