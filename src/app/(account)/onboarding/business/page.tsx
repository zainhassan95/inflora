import CountrySelect from "@/components/CountrySelect";
import { countryLabel } from "@/lib/tidy";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { Avatar } from "@/components/BloggerCard";
import SubmitButton from "@/components/SubmitButton";
import { deleteBrand, saveBrand, submitBusiness } from "./actions";

type Brand = { id: string; name: string; logo_url: string | null; business_type: string | null; instagram: string | null; website: string | null; phone: string | null; address: string | null; branches: string | null; country: string | null };

export default async function BusinessOnboarding({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; brand?: string }> }) {
  const { supabase, user, profile } = await requireMe();
  if (profile.role !== "business") redirect("/dashboard");
  const { t, lang } = await getT();
  const sp = await searchParams;
  const { data } = await supabase.from("brands").select("*").eq("owner_id", user.id).order("created_at");
  const brands = (data ?? []) as Brand[];
  const editing = brands.find((b) => b.id === sp.brand);
  const canSubmit = (profile.status === "incomplete" || profile.status === "rejected") && brands.length > 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="h1">{t("businessProfile")}</h1>
      {sp.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{t("error")}: {sp.error}</p>}
      {sp.saved && <p className="rounded-lg bg-emerald-50 p-3 text-sm">{t("saved")}</p>}

      <section className="card">
        <h2 className="h2">{t("myBrands")}</h2>
        {brands.length === 0 && <p className="text-sm text-black/60">{t("noBrands")}</p>}
        <ul className="divide-y divide-black/10">
          {brands.map((b) => (
            <li key={b.id} className="flex items-center gap-3 py-3">
              <Avatar url={b.logo_url} name={b.name} size={44} />
              <div className="flex-1">
                <div className="font-medium">{b.name}</div>
                <div className="text-xs text-black/60">{[b.business_type, countryLabel(b.country, lang), b.instagram && `@${b.instagram}`].filter(Boolean).join(" · ")}</div>
              </div>
              <Link className="btn-ghost" href={`/onboarding/business?brand=${b.id}`}>{t("editBrand")}</Link>
              <form action={deleteBrand}><input type="hidden" name="id" value={b.id} /><SubmitButton className="btn-ghost text-red-700" aria-label="Delete">✕</SubmitButton></form>
            </li>
          ))}
        </ul>
      </section>

      <form action={saveBrand} className="card space-y-4" key={editing?.id ?? "new"}>
        <h2 className="h2">{editing ? t("editBrand") : t("addBrand")}</h2>
        <input type="hidden" name="id" value={editing?.id ?? ""} />
        <input type="hidden" name="logo_current" value={editing?.logo_url ?? ""} />
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{t("brandName")} *</label><input className="input" name="name" required defaultValue={editing?.name ?? ""} /></div>
          <div><label className="label">{t("logo")}</label><input type="file" name="logo" accept="image/*" className="block w-full min-w-0 max-w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-stone file:px-4 file:py-2 file:text-sm file:font-medium" /></div>
          <div><label className="label">{t("businessType")}</label><input className="input" name="business_type" defaultValue={editing?.business_type ?? ""} /></div>
          <div><label className="label">{t("instagram")}</label><input className="input" dir="ltr" name="instagram" placeholder="@" defaultValue={editing?.instagram ?? ""} /></div>
          <div><label className="label">{t("website")}</label><input className="input" dir="ltr" type="url" name="website" placeholder="https://" defaultValue={editing?.website ?? ""} /></div>
          <div><label className="label">{t("phone")}</label><input className="input" dir="ltr" name="phone" defaultValue={editing?.phone ?? profile.phone ?? ""} /></div>
          <div><label className="label">{t("country")}</label><CountrySelect lang={lang} value={editing?.country} /></div>
          <div><label className="label">{t("address")}</label><input className="input" name="address" defaultValue={editing?.address ?? ""} /></div>
          <div><label className="label">{t("branches")}</label><input className="input" name="branches" defaultValue={editing?.branches ?? ""} /></div>
        </div>
        <div className="flex gap-2">
          <SubmitButton pendingText={t("saving")}>{t("save")}</SubmitButton>
          {editing && <Link className="btn-ghost" href="/onboarding/business">{t("back")}</Link>}
        </div>
      </form>

      {(profile.status === "incomplete" || profile.status === "rejected") && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#e9e1d3] p-4 text-sm">
          <span>{t("needBrand")}</span>
          <form action={submitBusiness}><SubmitButton disabled={!canSubmit} pendingText={t("sending")}>{t("submitReview")}</SubmitButton></form>
        </div>
      )}
    </div>
  );
}
