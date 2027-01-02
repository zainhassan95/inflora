import CountrySelect from "@/components/CountrySelect";
import WhatsAppButton from "@/components/WhatsAppButton";
import NationalitySelect from "@/components/NationalitySelect";
import { getAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isSuper, requireAdmin, type Profile } from "@/lib/auth";
import { getT, NICHES, PLATFORMS } from "@/lib/i18n";
import { StatusBadge } from "@/components/StatusBanner";
import ConfirmEmail from "../../ConfirmEmail";
import { Avatar, BLOGGER_SELECT_FULL, type BloggerFull } from "@/components/BloggerCard";
import SubmitButton from "@/components/SubmitButton";
import AdminNotice from "../../AdminNotice";
import { deleteAccount, deleteBrand, saveBrand, updateAccount, updateInfluencer } from "../../edit-actions";

function F({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return <div className={wide ? "md:col-span-2" : ""}><label className="label">{label}</label>{children}</div>;
}

export default async function AdminUser({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase, user, profile: me } = await requireAdmin();
  const { t, lang } = await getT();
  const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  const p = data as Profile | null;
  if (!p) notFound();
  const isInf = p.role === "blogger";
  const authUser = (await getAdminClient()?.auth.admin.getUserById(id))?.data.user ?? null;

  const [{ data: bp }, { data: brands }, { data: owned }, { data: invited }] = await Promise.all([
    isInf ? (getAdminClient() ?? supabase).from("blogger_profiles").select(BLOGGER_SELECT_FULL).eq("user_id", id).maybeSingle() : Promise.resolve({ data: null }),
    !isInf ? supabase.from("brands").select("*").eq("owner_id", id).order("created_at") : Promise.resolve({ data: [] }),
    supabase.from("campaigns").select("id, title, status, created_at").eq("owner_id", id).order("created_at", { ascending: false }),
    supabase.from("campaign_invites").select("id, status, campaigns(id, title)").eq("influencer_id", id).order("created_at", { ascending: false }),
  ]);
  const b = bp as BloggerFull | null;
  const social = (pf: string) => b?.blogger_socials.find((s) => s.platform === pf);
  const back = isInf ? "/admin/influencers" : "/admin/businesses";

  return (
    <div className="space-y-6">
      <Link href={back} className="btn-ghost">← {t("back")}</Link>
      <AdminNotice saved={sp.saved} error={sp.error} savedText={t("adm_saved")} />

      <div className="flex flex-wrap items-center gap-4">
        <Avatar url={b?.avatar_url ?? brands?.[0]?.logo_url ?? null} name={p.full_name ?? p.email ?? "?"} size={64} />
        <div>
          <div className="flex flex-wrap items-center gap-2"><h1 className="font-serif text-3xl">{b?.display_name || p.full_name || p.email}</h1><StatusBadge status={p.status} lang={lang} />{authUser && !authUser.email_confirmed_at && <ConfirmEmail id={p.id} back={`/admin/users/${p.id}`} lang={lang} />}{p.is_admin && <span className="chip bg-ink text-cream">{t("admin")}</span>}</div>
          <div className="text-sm text-ink/60">{t(p.role)} · <span dir="ltr">{p.email}</span> · {t("adm_joined")} {new Date(p.created_at).toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB")}</div>
        </div>
      </div>

      {/* Account */}
      <form action={updateAccount.bind(null, id)} className="card space-y-4">
        <h2 className="h2 mb-0">{t("adm_account")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <F label={t("fullName")}><input name="full_name" defaultValue={p.full_name ?? ""} className="input" /></F>
          <F label={t("phone")}><input name="phone" defaultValue={p.phone ?? ""} className="input" dir="ltr" /><WhatsAppButton phone={p.phone} ar={lang === "ar"} /></F>
          <F label={t("email")}><input name="email" type="email" defaultValue={p.email ?? ""} className="input" dir="ltr" /></F>
          <F label={t("adm_status")}>
            <select name="status" defaultValue={p.status} className="input">
              {["incomplete", "pending", "approved", "rejected", "suspended"].map((s) => <option key={s} value={s}>{t(`st_${s}`)}</option>)}
            </select>
          </F>
          <F label={t("adminNote")} wide><textarea name="review_note" defaultValue={p.review_note ?? ""} className="input" rows={2} /></F>
        </div>
        {isSuper(me) && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_admin" defaultChecked={p.is_admin} className="accent-[#1a2320]" />{t("adm_isAdmin")}</label>}
        <SubmitButton data-testid="save-account">{t("save")}</SubmitButton>
      </form>

      {/* Influencer profile, socials, prices */}
      {isInf && (
        <form action={updateInfluencer.bind(null, id)} className="card space-y-5" encType="multipart/form-data">
          <h2 className="h2 mb-0">{t("adm_influencerProfile")}</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Avatar url={b?.avatar_url ?? null} name={b?.display_name ?? "?"} size={72} />
            <div className="space-y-1 text-sm">
              <input type="file" name="avatar" accept="image/*" className="block w-full min-w-0 max-w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-stone file:px-4 file:py-2 file:text-sm file:font-medium" />
              {b?.avatar_url && <label className="flex items-center gap-2"><input type="checkbox" name="remove_avatar" />{t("adm_removePhoto")}</label>}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <F label={t("adm_displayName")}><input name="display_name" defaultValue={b?.display_name ?? p.full_name ?? ""} className="input" /></F>
            <F label={t("age")}><input name="age" type="number" min={13} max={99} defaultValue={b?.age ?? ""} className="input" dir="ltr" /></F>
            <F label={t("gender")}>
              <select name="gender" defaultValue={b?.gender ?? ""} className="input"><option value="">—</option><option value="female">{t("female")}</option><option value="male">{t("male")}</option></select>
            </F>
            <F label={t("nationality")}><NationalitySelect lang={lang} value={b?.nationality} /></F>
            <F label={t("country")}><CountrySelect lang={lang} value={b?.country} /></F>
            <F label={t("area")}><input name="area" defaultValue={b?.area ?? ""} className="input" /></F>
            <F label={t("bio")} wide><textarea name="bio" defaultValue={b?.bio ?? ""} rows={3} className="input" /></F>
            <F label={t("avgViews")}><input name="avg_views" type="number" min={0} defaultValue={b?.avg_views ?? ""} className="input" dir="ltr" /></F>
            <F label={t("engagement")}><input name="engagement_rate" type="number" min={0} step="0.01" defaultValue={b?.engagement_rate ?? ""} className="input" dir="ltr" /></F>
          </div>
          <div>
            <div className="label">{t("adm_interests")}</div>
            <div className="flex flex-wrap gap-2">
              {NICHES.map((n) => (
                <label key={n} className="chip cursor-pointer gap-1.5 bg-white py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-stone">
                  <input type="checkbox" name="niches" value={n} defaultChecked={b?.niches.includes(n)} className="accent-[#1a2320]" />{t(`n_${n}`)}
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="label">{t("adm_socials")}</div>
            <p className="mb-2 text-xs text-ink/50">{t("adm_socialsHint")}</p>
            <div className="space-y-2">
              {PLATFORMS.map((pf) => (
                <div key={pf} className="grid items-center gap-2 md:grid-cols-[110px_1fr_1.4fr_130px]">
                  <span className="text-sm font-medium">{t(`p_${pf}`)}</span>
                  <input name={`h_${pf}`} defaultValue={social(pf)?.handle ?? ""} placeholder="@handle" className="input" dir="ltr" />
                  <input name={`u_${pf}`} defaultValue={social(pf)?.url ?? ""} placeholder="https://…" className="input" dir="ltr" />
                  <input name={`f_${pf}`} type="number" min={0} defaultValue={social(pf)?.followers ?? ""} placeholder={t("followers")} className="input" dir="ltr" />
                </div>
              ))}
            </div>
          </div>
          <SubmitButton data-testid="save-influencer">{t("save")}</SubmitButton>
        </form>
      )}

      {/* Business brands */}
      {!isInf && (
        <section className="space-y-3">
          <h2 className="h2 mb-0">{t("adm_brands")}</h2>
          {[...(brands ?? []), null].map((br) => (
            <form key={br?.id ?? "new"} action={saveBrand.bind(null, id, br?.id ?? null)} className="card space-y-3" encType="multipart/form-data">
              <div className="flex items-center gap-3">
                {br && <Avatar url={br.logo_url} name={br.name} size={48} />}
                <h3 className="font-medium">{br ? br.name : `+ ${t("adm_addBrand")}`}</h3>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <F label={t("adm_brandName")}><input name="name" defaultValue={br?.name ?? ""} className="input" required={!!br} /></F>
                <F label={t("adm_businessType")}><input name="business_type" defaultValue={br?.business_type ?? ""} className="input" /></F>
                <F label={t("instagramAccount")}><input name="instagram" defaultValue={br?.instagram ?? ""} className="input" dir="ltr" /></F>
                <F label={t("adm_website")}><input name="website" defaultValue={br?.website ?? ""} className="input" dir="ltr" /></F>
                <F label={t("phone")}><input name="phone" defaultValue={br?.phone ?? ""} className="input" dir="ltr" />{br?.phone !== p.phone && <WhatsAppButton phone={br?.phone} ar={lang === "ar"} />}</F>
                <F label={t("country")}><CountrySelect lang={lang} value={br?.country} /></F>
                <F label={t("locationAddress")}><input name="address" defaultValue={br?.address ?? ""} className="input" /></F>
                <F label={t("adm_branches")}><input name="branches" defaultValue={br?.branches ?? ""} className="input" /></F>
                <F label={t("adm_logo")}><input type="file" name="logo" accept="image/*" className="block w-full min-w-0 max-w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-stone file:px-4 file:py-2 file:text-sm file:font-medium" /></F>
              </div>
              <div className="flex flex-wrap gap-2">
                <SubmitButton>{br ? t("save") : t("adm_addBrand")}</SubmitButton>
                {br && <SubmitButton className="btn-ghost text-red-700" formAction={deleteBrand.bind(null, id, br.id)} formNoValidate>{t("adm_deleteBrand")}</SubmitButton>}
              </div>
            </form>
          ))}
        </section>
      )}

      {/* Activity */}
      <section className="card">
        <h2 className="h2">{t("campaigns")}</h2>
        {!owned?.length && !invited?.length && <p className="text-sm text-ink/60">{t("noCampaigns")}</p>}
        <ul className="divide-y divide-ink/10 text-sm">
          {owned?.map((c) => (
            <li key={c.id} className="flex justify-between gap-3 py-2"><Link href={`/admin/campaigns/${c.id}`} className="hover:underline">{c.title}</Link><span className="chip">{t(`status_${c.status}`)}</span></li>
          ))}
          {(invited as unknown as { id: string; status: string; campaigns: { id: string; title: string } | null }[] | null)?.map((i) => (
            <li key={i.id} className="flex justify-between gap-3 py-2"><Link href={`/admin/campaigns/${i.campaigns?.id}`} className="hover:underline">{i.campaigns?.title}</Link><span className="chip">{t(`is_${i.status}`)}</span></li>
          ))}
        </ul>
      </section>

      {/* Danger zone */}
      {id !== user.id && isSuper(me) && (
        <form action={deleteAccount.bind(null, id)} className="card space-y-3 border-red-200">
          <h2 className="h2 mb-0 text-red-800">{t("adm_danger")}</h2>
          <p className="text-sm text-ink/70">{t("adm_deleteHint")}</p>
          <input name="confirm" placeholder={p.email ?? ""} className="input max-w-md" dir="ltr" autoComplete="off" />
          <SubmitButton className="btn bg-red-700 hover:bg-red-800" data-testid="delete-account">{t("adm_deleteAccount")}</SubmitButton>
        </form>
      )}
    </div>
  );
}
