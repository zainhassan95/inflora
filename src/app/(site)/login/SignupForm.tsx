"use client";
import { COUNTRY_LIST } from "@/lib/tidy";
import { NATIONALITY_LIST } from "@/lib/tidy";
import { useActionState, useState } from "react";
import Link from "next/link";
import { signup, type AuthState } from "./actions";
import { ResendConfirm } from "./ResendConfirm";
import { EmailInput } from "./EmailInput";
import TermsCheckbox from "@/components/TermsCheckbox";

type T = Record<string, string>;
const COUNTRIES = COUNTRY_LIST.filter(([en]) => en !== "Other");

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="label">{label}</label>{children}</div>;
}

export function SignupForm({ t, role: initialRole, niches }: { t: T; role: string; niches: { key: string; label: string; desc: string }[] }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signup, undefined);
  const [role, setRole] = useState(initialRole);
  const [dismissed, setDismissed] = useState<AuthState>(undefined);
  const [localError, setLocalError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  // Check on the device first, so a mistake doesn't send the form and clear what was typed
  const precheck = (e: React.FormEvent<HTMLFormElement>) => {
    if (role !== "blogger") return;
    const f = new FormData(e.currentTarget);
    const has = (k: string) => String(f.get(k) || "").trim() !== "";
    let msg: string | null = null;
    const file = f.get("avatar");
    if (!(file instanceof File) || file.size === 0) msg = t.needPhoto;
    else if (file.size > 5 * 1024 * 1024) msg = t.photoTooBig;
    else if (!has("instagram") && !has("tiktok") && !has("snapchat")) msg = t.needSocial;
    else if (!f.getAll("niches").length) msg = t.needInterest;
    setLocalError(msg);
    if (msg) e.preventDefault();
  };
  if (state?.message) return (
    <div className="space-y-4" data-testid="check-email">
      <div className="rounded-lg bg-[#e9e1d3] p-4 text-sm">
        <p>{state.email ? t.checkEmailTo : t.checkEmail}</p>
        {state.email && <p className="mt-1 font-semibold" dir="ltr">{state.email}</p>}
      </div>
      {state.email && <ResendConfirm email={state.email} t={t} />}
    </div>
  );
  const err = localError ?? (state?.error && state !== dismissed ? (t[state.error] ?? state.error) : null);
  const handleInput = (name: string, label: string) => (
    <Field label={label}>
      <div className="flex items-center rounded-lg border border-black/20 focus-within:border-black" dir="ltr">
        <span className="ps-3 text-sm text-black/50">@</span>
        <input className="w-full rounded-lg bg-transparent px-2 py-2 text-sm outline-none" name={name} autoComplete="off" />
      </div>
    </Field>
  );

  return (
    <form action={action} onSubmit={precheck} className="space-y-4" encType="multipart/form-data">
      <fieldset>
        <legend className="label">{t.accountType}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["blogger", "business"] as const).map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 rounded-lg border border-black/20 px-3 py-2 text-sm has-[:checked]:border-black has-[:checked]:bg-[#e9e1d3]">
              <input type="radio" name="role" value={r} checked={role === r} onChange={() => { setRole(r); setDismissed(state); setLocalError(null); }} className="accent-black" />
              {t[r]}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label={t.fullName}><input className="input" name="full_name" required /></Field>
      <Field label={t.phone}><input className="input" name="phone" type="tel" placeholder="+965" required dir="ltr" /></Field>

      {role === "business" ? (
        <>
          <Field label={t.companyName}><input className="input" name="company_name" required /></Field>
          <Field label={t.country}>
            <select className="input" name="country" defaultValue="Kuwait" data-testid="owner-country">
              {COUNTRIES.map(([en, ar]) => <option key={en} value={en}>{t.lang === "ar" ? ar : en}</option>)}
              <option value="Other">{t.otherCountry}</option>
            </select>
          </Field>
          {handleInput("instagram", t.instagramAccount)}
        </>
      ) : (
        <>
          <div className="flex items-center gap-4 rounded-xl bg-black/[0.03] p-3">
            <label className="relative flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-ink/25 bg-white hover:border-ink/50">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="" className="h-full w-full object-cover" />
              ) : (
                <svg viewBox="0 0 24 24" className="h-8 w-8 text-ink/40" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" /></svg>
              )}
              <input type="file" name="avatar" accept="image/*" className="sr-only" data-testid="avatar-input"
                onChange={(e) => { const f = e.target.files?.[0]; setPhoto(f ? URL.createObjectURL(f) : null); }} />
            </label>
            <div className="text-sm">
              <div className="font-medium">{t.profilePhoto} *</div>
              <div className="text-xs text-black/50">{t.profilePhotoHint}</div>
              <div className="mt-1 text-xs underline">{photo ? t.changePhoto : t.choosePhoto}</div>
            </div>
          </div>
          <div className="space-y-3 rounded-xl bg-black/[0.03] p-3">
            {handleInput("instagram", t.instagramAccount)}
            {handleInput("tiktok", t.tiktokAccount)}
            {handleInput("snapchat", t.snapchatAccount)}
            <p className="text-xs text-black/50">{t.socialsHint}</p>
          </div>
          <fieldset>
            <legend className="label">{t.interests}</legend>
            <p className="mb-2 text-xs text-black/50">{t.interestsHint}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {niches.map((n) => (
                <label key={n.key} className="flex cursor-pointer items-start gap-2 rounded-lg border border-ink/15 bg-white px-3 py-2 transition has-[:checked]:border-ink has-[:checked]:bg-stone">
                  <input type="checkbox" name="niches" value={n.key} className="mt-1 accent-ink" />
                  <span>
                    <span className="block text-sm font-medium">{n.label}</span>
                    <span className="block text-xs text-black/50">{n.desc}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t.age}><input className="input" name="age" type="number" min={13} max={99} required dir="ltr" /></Field>
            <Field label={t.gender}>
              <select className="input" name="gender" required defaultValue="">
                <option value="" disabled>{t.choose}</option>
                <option value="female">{t.female}</option>
                <option value="male">{t.male}</option>
              </select>
            </Field>
          </div>
          <Field label={t.nationality}>
            <select className="input" name="nationality" required defaultValue="" data-testid="nationality-select">
              <option value="" disabled>{t.choose}</option>
              {NATIONALITY_LIST.map((n) => <option key={n.key} value={n.key}>{t.lang === "ar" ? n.ar : n.en}</option>)}
            </select>
          </Field>
          <fieldset>
            <legend className="label">{t.currentLocation}</legend>
            <div className="grid grid-cols-2 gap-3">
              <select className="input" name="country" defaultValue="Kuwait" aria-label={t.country}>
                {COUNTRIES.map(([en, ar]) => <option key={en} value={en}>{t.lang === "ar" ? ar : en}</option>)}
                <option value="Other">{t.otherCountry}</option>
              </select>
              <input className="input" name="area" required placeholder={t.areaPlaceholder} aria-label={t.area} />
            </div>
          </fieldset>
        </>
      )}

      <Field label={t.email}><EmailInput didYouMean={t.didYouMean} /></Field>
      <Field label={t.password}><input className="input" name="password" type="password" minLength={8} required dir="ltr" /></Field>
      {err && <p className="text-sm text-red-700">{err}</p>}
      <TermsCheckbox ar={t.lang === "ar"} />
      <button className="btn w-full" disabled={pending}>{t.signup}</button>
      <p className="text-center text-sm text-black/60">{t.haveAccount} <Link className="underline" href="/login">{t.login}</Link></p>
    </form>
  );
}
