"use client";
import { COUNTRY_LIST } from "@/lib/tidy";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase/client";
import type { BloggerFull } from "@/components/BloggerCard";
import InfluencerCard from "@/components/InfluencerCard";
import { createCampaign, publishCampaign } from "../actions";

type T = Record<string, string>;
type Opt = { key: string; label: string };

const MAX_FILES = 10;
const MAX_SIZE = 50 * 1024 * 1024;

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-4 p-6">
      <h2 className="flex items-center gap-3 font-serif text-2xl">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-sm text-sand" style={{ fontFamily: "Inter" }}>{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Chips({ name, options, value, onChange }: { name: string; options: Opt[]; value?: string[]; onChange?: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o.key} className="chip cursor-pointer gap-1.5 bg-white py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-stone">
          <input
            type="checkbox"
            name={name}
            value={o.key}
            className="accent-ink"
            checked={value ? value.includes(o.key) : undefined}
            onChange={onChange && value ? (e) => onChange(e.target.checked ? [...value, o.key] : value.filter((x) => x !== o.key)) : undefined}
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

export default function CampaignForm({
  t, L, lang, packages, initialPackage, brands, bloggers, niches, platforms, services,
}: { t: T; L: T; lang: string; packages: { n: number; price: number }[]; initialPackage: number; brands: { id: string; name: string }[]; bloggers: BloggerFull[]; niches: Opt[]; platforms: Opt[]; services: Opt[] }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [chosenPlatforms, setChosenPlatforms] = useState<string[]>([]);
  const [gender, setGender] = useState("");
  const [country, setCountry] = useState("");
  const [minFollowers, setMinFollowers] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [pkg, setPkg] = useState(initialPackage);
  const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
  const [locationType, setLocationType] = useState("onsite");
  const [rewardType, setRewardType] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);


  const matches = useMemo(() => {
    if (!interests.length) return [];
    const min = Number(minFollowers) || 0;
    return bloggers
      .map((b) => {
        const overlap = b.niches.filter((n) => interests.includes(n)).length;
        const socials = chosenPlatforms.length ? b.blogger_socials.filter((s) => chosenPlatforms.includes(s.platform)) : b.blogger_socials;
        const followers = socials.reduce((sum, s) => sum + (s.followers || 0), 0);
        return { b, overlap, followers, socials };
      })
      .filter((x) => x.overlap > 0 && (!gender || x.b.gender === gender) && (!country || (x.b.country || "Kuwait") === country) && x.followers >= min && (!chosenPlatforms.length || x.socials.length > 0))
      .sort((a, z) => z.overlap - a.overlap || z.followers - a.followers);
  }, [bloggers, interests, chosenPlatforms, gender, country, minFollowers]);

  const byId = useMemo(() => Object.fromEntries(bloggers.map((b) => [b.user_id, b])), [bloggers]);
  const toggle = (id: string) => {
    setError(null);
    if (!selected.includes(id) && pkg && selected.length >= pkg) return setError(fill(t.packageFull, { n: pkg }));
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };
  const choosePackage = (n: number) => { setPkg(n); setError(null); setSelected((s) => s.slice(0, n)); };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_FILES) break;
      if (f.size > MAX_SIZE) { setError(`${f.name}: > 50 MB`); continue; }
      next.push(f);
    }
    setFiles(next);
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.delete("files");
    if (!String(fd.get("title") || "").trim()) return setError(t.needTitle);
    if (!String(fd.get("brief") || "").trim()) return setError(t.needBrief);
    if (!rewardType) return setError(t.needReward);
    if (!String(fd.get("reward_details") || "").trim()) return setError(t.needRewardDetails);
    if (!pkg) return setError(t.needPackage);
    if (selected.length !== pkg) return setError(fill(t.needExact, { n: pkg, have: selected.length }));

    setBusy(t.publishing);
    const created = await createCampaign(fd);
    if (!created.id) { setBusy(null); return setError(t[created.error ?? ""] ?? created.error ?? t.error); }

    if (files.length) {
      setBusy(t.uploading);
      const supabase = getBrowserClient();
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const ext = (f.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
        const path = `${created.id}/${i + 1}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
        const up = await supabase.storage.from("campaign-files").upload(path, f, { contentType: f.type || undefined });
        if (up.error) { setBusy(null); return setError(`${f.name}: ${up.error.message}`); }
        const rec = await supabase.from("campaign_files").insert({ campaign_id: created.id, path, name: f.name, mime: f.type || null, size_bytes: f.size });
        if (rec.error) { setBusy(null); return setError(rec.error.message); }
      }
    }

    setBusy(t.publishing);
    const pub = await publishCampaign(created.id, selected);
    if (pub.error) { setBusy(null); return setError(t[pub.error] ?? pub.error); }
    router.push(`/campaigns/${created.id}?new=1`);
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mx-auto max-w-4xl space-y-6 pb-28">
      <h1 className="h1">{t.newCampaign}</h1>

      <Section n={1} title={t.step_package}>
        <p className="text-sm text-ink/60">{t.packageHint}</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="packages">
          {packages.map((p) => (
            <label key={p.n} className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-ink/15 bg-white p-4 text-center transition has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-cream">
              <input type="radio" name="package_size" value={p.n} checked={pkg === p.n} onChange={() => choosePackage(p.n)} className="sr-only" data-package={p.n} />
              <span className="font-serif text-3xl" dir="ltr">{p.n}</span>
              <span className="text-xs opacity-70">{t.pkgInfluencers}</span>
              <span className="mt-1 text-sm font-semibold" dir="ltr">{p.price} {t.kd}</span>
            </label>
          ))}
        </div>
      </Section>

      <Section n={2} title={t.step_basics}>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">{t.brandLabel}</label>
            <select name="brand_id" className="input" required defaultValue={brands[0]?.id}>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">{t.campaignTitle} *</label>
            <input name="title" className="input" required placeholder={t.campaignTitlePh} />
          </div>
        </div>
        <div>
          <label className="label">{t.platforms}</label>
          <Chips name="platforms" options={platforms} value={chosenPlatforms} onChange={setChosenPlatforms} />
        </div>
        <div>
          <label className="label">{t.contentTypes}</label>
          <Chips name="content_types" options={services} />
        </div>
        <div>
          <label className="label">{t.deliverables}</label>
          <input name="deliverables" className="input" placeholder={t.deliverablesPh} />
        </div>
      </Section>

      <Section n={3} title={t.step_brief}>
        <div>
          <label className="label">{t.brief} *</label>
          <textarea name="brief" className="input" rows={5} required placeholder={t.briefPh} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">✓ {t.dos}</label><textarea name="dos" className="input" rows={4} placeholder={t.dosPh} /></div>
          <div><label className="label">✕ {t.donts}</label><textarea name="donts" className="input" rows={4} placeholder={t.dontsPh} /></div>
        </div>
        <div><label className="label">{t.hashtags}</label><input name="hashtags" className="input" dir="ltr" placeholder={t.hashtagsPh} /></div>
      </Section>

      <Section n={4} title={t.step_files}>
        <p className="text-sm text-ink/60">{t.filesHint}</p>
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-cream px-4 py-8 text-sm transition hover:border-ink/40">
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-ink/50" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true"><path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="font-medium">{t.addFiles}</span>
          <input type="file" name="files" multiple className="sr-only" accept="image/*,video/*,application/pdf,.doc,.docx,.ppt,.pptx,.key,.zip" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        </label>
        {files.length > 0 && (
          <ul className="grid gap-2 sm:grid-cols-2">
            {files.map((f, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-2">
                {f.type.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={URL.createObjectURL(f)} alt="" className="h-12 w-12 rounded-lg object-cover" />
                ) : (
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-stone text-[10px] font-semibold uppercase">{f.name.split(".").pop()}</span>
                )}
                <span className="min-w-0 flex-1"><span className="block truncate text-sm">{f.name}</span><span className="text-xs text-ink/50" dir="ltr">{(f.size / 1024 / 1024).toFixed(1)} MB</span></span>
                <button type="button" className="btn-ghost text-xs text-red-700" onClick={() => setFiles(files.filter((_, j) => j !== i))}>{t.removeFile}</button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section n={5} title={t.step_when}>
        <div>
          <label className="label">{t.locationType}</label>
          <div className="flex flex-wrap gap-2">
            {(["onsite", "delivery", "remote"] as const).map((k) => (
              <label key={k} className="chip cursor-pointer gap-1.5 bg-white py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-stone">
                <input type="radio" name="location_type" value={k} checked={locationType === k} onChange={() => setLocationType(k)} className="accent-ink" />
                {t[`lt_${k}`]}
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{t.eventDate}</label><input type="date" name="event_date" className="input" /></div>
          <div><label className="label">{t.eventTime}</label><input type="time" name="event_time" className="input" /></div>
        </div>
        {locationType === "onsite" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="label">{t.locationName}</label><input name="location_name" className="input" placeholder={t.locationNamePh} /></div>
            <div><label className="label">{t.locationAddress}</label><input name="location_address" className="input" /></div>
            <div className="md:col-span-2"><label className="label">{t.mapLink}</label><input name="location_map_url" type="url" dir="ltr" className="input" placeholder="https://maps.app.goo.gl/…" /></div>
          </div>
        )}
      </Section>

      <Section n={6} title={`${t.step_reward} *`}>
        <p className="text-sm text-ink/60">{t.rewardHint}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(["voucher", "gift_card", "product", "experience", "service", "other"] as const).map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-stone">
              <input type="radio" name="reward_type" value={k} checked={rewardType === k} onChange={() => setRewardType(k)} className="accent-ink" data-reward={k} />
              {t[`rw_${k}`]}
            </label>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{t.rewardDetails} *</label><input name="reward_details" className="input" placeholder={t.rewardDetailsPh} /></div>
          <div><label className="label">{t.feeKwd}</label><input name="fee_kwd" type="number" min={0} step="0.001" dir="ltr" className="input" placeholder="KD" /></div>
        </div>
      </Section>

      <Section n={7} title={t.step_pick}>
        <p className="text-sm text-ink/60">{t.pickHint}</p>
        <div>
          <label className="label">{t.sec_niche}</label>
          <Chips name="niches" options={niches} value={interests} onChange={setInterests} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <select className="input" value={country} onChange={(e) => setCountry(e.target.value)} aria-label={t.country} data-testid="filter-country">
            <option value="">{t.allCountries}</option>
            {COUNTRY_LIST.filter(([en]) => bloggers.some((b) => (b.country || "Kuwait") === en)).map(([en, ar]) => <option key={en} value={en}>{lang === "ar" ? ar : en}</option>)}
          </select>
          <select className="input" value={gender} onChange={(e) => setGender(e.target.value)} aria-label={t.gender}>
            <option value="">{t.gender}</option><option value="female">{t.female}</option><option value="male">{t.male}</option>
          </select>
          <input className="input" type="number" min={0} dir="ltr" placeholder={t.minFollowers} value={minFollowers} onChange={(e) => setMinFollowers(e.target.value)} />
        </div>

        {!interests.length ? (
          <p className="rounded-xl bg-cream p-4 text-sm text-ink/60">{t.pickInterestsFirst}</p>
        ) : !matches.length ? (
          <p className="rounded-xl bg-cream p-4 text-sm text-ink/60">{t.noMatches}</p>
        ) : (
          <>
          {pkg > 0 && new Set([...selected, ...matches.map((m) => m.b.user_id)]).size < pkg && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900" data-testid="not-enough">{fill(t.notEnoughMatches, { n: pkg, have: new Set([...selected, ...matches.map((m) => m.b.user_id)]).size })}</p>
          )}
          <ul className="grid gap-3 md:grid-cols-2" data-testid="matches">
            {matches.map(({ b }) => {
              const on = selected.includes(b.user_id);
              return (
                <li key={b.user_id}>
                  <InfluencerCard b={b} L={L} selected={on}
                    action={<button type="button" onClick={() => toggle(b.user_id)} className={`${on ? "btn" : "btn-outline"} shrink-0 px-3 py-1 text-xs`} data-select={b.user_id}>{on ? `✓ ${t.selected}` : t.select}</button>} />
                </li>
              );
            })}
          </ul>
          </>
        )}
      </Section>

      {/* Sticky bar with the selection and the publish button */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-white/95 backdrop-blur md:start-64">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0 text-sm">
            <span className={`font-medium ${pkg && selected.length === pkg ? "text-green-700" : ""}`} data-testid="chosen-count">{pkg ? fill(t.chosenOf, { have: selected.length, n: pkg }) : `${t.selectedCount}: ${selected.length}`}</span>
            {selected.length > 0 && <span className="ms-2 truncate text-ink/60">{selected.map((id) => byId[id]?.display_name).join("، ")}</span>}
            {error && <div className="text-red-700" role="alert">{error}</div>}
          </div>
          <button className="btn gap-2 px-6 py-2.5" disabled={!!busy || !pkg || selected.length !== pkg} data-testid="publish">
            {busy && <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>}
            {busy ?? t.sendInvites}
          </button>
        </div>
      </div>
      <input type="hidden" name="lang" value={lang} />
    </form>
  );
}
