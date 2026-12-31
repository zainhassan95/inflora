import { getMe } from "@/lib/auth";
import { unstable_cache } from "next/cache";
import Link from "next/link";
import Pricing from "@/components/Pricing";
import { getT, NICHES } from "@/lib/i18n";
import { getAdminClient } from "@/lib/supabase/admin";
import { getHomeContent } from "@/lib/home-content";
import { getSettings } from "@/lib/settings";
import { TEXT_FIELDS, heroClass, heroStyleAttr, readTheme, textKey } from "@/lib/theme";
import { cardsMode, mediaUrl, readCards, readFeatures, readGallery, readPackages } from "@/lib/site-media";
import SiteMedia from "@/components/SiteMedia";
import Icon from "@/components/Icon";
import SocialIcon from "@/components/SocialIcon";

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`eyebrow ${light ? "text-sand/70" : "text-ink/50"}`}>{children}</p>;
}

function Title({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <h2 className={`mt-3 font-serif text-3xl leading-tight md:text-5xl ${light ? "text-cream" : "text-ink"}`}>{children}</h2>;
}

const CHIPS = ["food", "beauty", "fashion", "lifestyle", "fitness", "travel", "tech", "family"];
const TONES = ["bg-[#e8dcc6] text-ink", "bg-[#d8c8d0] text-ink", "bg-[#2f3d37] text-cream", "bg-[#c9d3c4] text-ink"];
const ICON: Record<string, string> = { food: "food", beauty: "spark", fashion: "bag", lifestyle: "heart" };

/** How many approved influencers each interest has (numbers only, no personal details), for the home page. */
const influencerCounts = unstable_cache(async (): Promise<Record<string, number>> => {
  const admin = getAdminClient();
  if (!admin) return {};
  const { data, error } = await admin.from("blogger_profiles").select("niches, profiles!inner(status)").eq("profiles.status", "approved");
  if (error) throw new Error(error.message);
  const out: Record<string, number> = {};
  for (const r of data ?? []) for (const n of (r.niches as string[]) ?? []) out[n] = (out[n] ?? 0) + 1;
  return out;
}, ["home-counts"], { revalidate: 120, tags: ["influencers"] });

type Featured = { id: string; name: string; avatar: string; niches: string[]; followers: number; platform: string };

/** Approved influencers with a photo, for the home page cards: photo, display name, interests and followers only. */
const featuredInfluencers = unstable_cache(async (): Promise<Featured[]> => {
  const admin = getAdminClient();
  if (!admin) return [];
  const { data, error } = await admin.from("blogger_profiles")
    .select("user_id, display_name, avatar_url, niches, profiles!inner(status, created_at), blogger_socials(platform, followers)")
    .eq("profiles.status", "approved").not("avatar_url", "is", null).limit(200);
  if (error) throw new Error(error.message);
  const joined = (r: { profiles: unknown }) => (r.profiles as { created_at: string } | null)?.created_at ?? "";
  // Newest approved influencers first.
  return [...(data ?? [])].sort((a, b) => joined(b).localeCompare(joined(a))).slice(0, 8).map((r) => {
    const socials = (r.blogger_socials as { platform: string; followers: number }[]) ?? [];
    const top = [...socials].sort((a, b) => (b.followers || 0) - (a.followers || 0))[0];
    return { id: r.user_id, name: r.display_name, avatar: r.avatar_url as string, niches: (r.niches as string[]) ?? [],
      followers: socials.reduce((a, x) => a + (x.followers || 0), 0), platform: top?.platform ?? "instagram" };
  });
}, ["home-featured"], { revalidate: 120, tags: ["influencers"] });

const followersText = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : String(n));

export default async function Home() {
  const { lang, t } = await getT();
  const settings = await getSettings();
  const c = { ...getHomeContent(lang) };
  for (const f of TEXT_FIELDS) { const v = settings[textKey(f, lang)]?.trim(); if (v) c[f] = v; }
  const theme = readTheme(settings);
  const gallery = readGallery(settings);
  const bizMedia = mediaUrl(settings, "media_biz"), creatorMedia = mediaUrl(settings, "media_creator");
  // A failed read is not cached (it throws); the page still renders without the numbers or cards.
  const [counts, people] = await Promise.all([influencerCounts().catch(() => ({} as Record<string, number>)), featuredInfluencers().catch(() => [] as Featured[])]);
  const cards = readCards(settings, NICHES);
  const shownPeople = cardsMode(settings) === "cards" ? [] : people;
  // "Always show my cards": every card (up to 8). Automatic: cards only fill the first row until influencers with photos join.
  const fillers = cardsMode(settings) === "cards" ? cards : cards.slice(0, Math.max(0, 4 - shownPeople.length));
  const num = (n: number) => (lang === "ar" ? n.toLocaleString("ar-EG") : String(n));

  return (
    <div className="-mt-8">
      {/* Hero: dark rounded panel, big headline, interest search, interest cards */}
      <section className="full-bleed px-3 pt-3 md:px-5">
        <div style={heroStyleAttr(settings)} className={`${heroClass(settings)} relative overflow-hidden rounded-[2rem] bg-ink [&>*]:relative px-4 pb-10 pt-16 text-sand md:pb-14 md:pt-24`}>
          {theme.heroStyle === "video" && (
            <>
              <video src={theme.heroVideo} className="pointer-events-none !absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline aria-hidden="true" />
              <div className="pointer-events-none !absolute inset-0 bg-black/55" />
            </>
          )}
          <div className="mx-auto max-w-5xl text-center">
            <p className="text-sm text-sand/75">{c.heroEyebrow}</p>
            <h1 className="mx-auto mt-4 max-w-4xl font-serif text-5xl leading-[1.1] text-cream md:text-7xl">{c.heroTitle}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-sand/80 md:text-lg">{c.heroText}</p>

            <form action="/search" className="mx-auto mt-10 flex max-w-3xl items-center gap-2 rounded-full bg-white p-1.5 text-start text-ink shadow-xl" data-testid="hero-search">
              <select name="interest" aria-label={lang === "ar" ? "الاهتمام" : "Interest"} className="min-w-0 flex-1 cursor-pointer rounded-full bg-transparent px-4 py-3 text-sm outline-none md:text-base">
                <option value="">{lang === "ar" ? "ما نوع البلوقرز الذي تبحث عنه؟" : "What kind of influencers do you need?"}</option>
                {NICHES.map((n) => <option key={n} value={n}>{t(`n_${n}`)}</option>)}
              </select>
              <button className="shrink-0 rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream transition hover:bg-ink-soft md:px-8 md:text-base">{lang === "ar" ? "ابحث" : "Search"}</button>
            </form>
            <div className="mx-auto mt-5 flex max-w-4xl flex-wrap justify-center gap-2">
              {CHIPS.map((n) => (
                <Link key={n} href={`/search?interest=${n}`} className="rounded-full border border-sand/25 px-4 py-1.5 text-sm text-sand/90 transition hover:border-sand hover:bg-white/5">{t(`n_${n}`)}</Link>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-12 grid max-w-6xl grid-cols-2 gap-3 md:grid-cols-4">
            {shownPeople.map((f) => (
              <Link key={f.id} href="/search" className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-ink-soft text-start" data-testid="influencer-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.avatar} alt={f.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                {f.followers > 0 && (
                  <span className="absolute start-3 top-3 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-xs text-white backdrop-blur" dir="ltr">
                    <SocialIcon name={`social_${f.platform}`} />{followersText(f.followers)}
                  </span>
                )}
                <span className="absolute inset-x-3 bottom-3 text-white">
                  <span className="block truncate text-base font-semibold">{f.name}</span>
                  <span className="block truncate text-xs text-white/75">{f.niches.slice(0, 3).map((n) => t(`n_${n}`)).join(" · ")}</span>
                </span>
              </Link>
            ))}
            {fillers.map(({ niche: n, image }, i) => (
              <Link key={`${n}-${i}`} href={`/search?interest=${n}`} data-testid="interest-card" className={`group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl p-4 text-start transition hover:-translate-y-1 [&>*]:relative ${image ? "text-white" : TONES[i % TONES.length]}`}>
                {image && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="" loading="lazy" className="!absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    <span className="!absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  </>
                )}
                <span className="w-fit rounded-full bg-black/25 px-2.5 py-1 text-xs text-white backdrop-blur">
                  {counts[n] ? `${num(counts[n])} ${lang === "ar" ? "بلوقر" : counts[n] === 1 ? "influencer" : "influencers"}` : lang === "ar" ? "جديد" : "New"}
                </span>
                {image ? <span /> : <Icon name={ICON[n] ?? "spark"} className="mx-auto h-16 w-16 opacity-80 transition group-hover:scale-110" />}
                <span>
                  <span className="block text-lg font-semibold leading-tight">{t(`n_${n}`)}</span>
                  <span className="text-xs opacity-75">{lang === "ar" ? "اختر وأرسل الدعوات ←" : "Pick and invite →"}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-6">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 text-center text-sm text-ink/60 md:grid-cols-4">
          {c.trust.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </section>

      {/* Problem / solution */}
      <section className="py-20">
        <div className="max-w-2xl"><Eyebrow>{c.problemEyebrow}</Eyebrow><Title>{c.problemTitle}</Title></div>
        <div className="mt-10 overflow-hidden rounded-3xl border border-ink/10 bg-white">
          <div className="grid grid-cols-2 bg-stone/60 text-sm font-medium">
            <div className="px-5 py-3 text-ink/50">{c.beforeLabel}</div>
            <div className="px-5 py-3">{c.afterLabel}</div>
          </div>
          {c.problems.map((p) => (
            <div key={p.before} className="grid grid-cols-2 border-t border-ink/10 text-sm md:text-base">
              <div className="px-5 py-4 text-ink/45 line-through decoration-ink/20">{p.before}</div>
              <div className="flex items-start gap-2 px-5 py-4"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />{p.after}</div>
            </div>
          ))}
        </div>
      </section>

      {/* For businesses */}
      <section id="businesses" className="full-bleed scroll-mt-20 bg-stone/50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <div><Eyebrow>{c.bizEyebrow}</Eyebrow><Title>{c.bizTitle}</Title></div>
            <p className="text-ink/70 md:text-lg">{c.bizText}</p>
          </div>
          {bizMedia && <SiteMedia url={bizMedia} alt={c.bizTitle} className="mt-10 aspect-[16/7] w-full rounded-3xl object-cover" />}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.bizItems.map((it) => (
              <div key={it.title} className="rounded-3xl bg-white p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-sand"><Icon name={it.icon} /></div>
                <h3 className="mt-5 text-lg font-medium">{it.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{it.text}</p>
              </div>
            ))}
          </div>
          <Link className="btn mt-10 px-7 py-3" href="/signup?role=business">{c.ctaBusiness}</Link>
        </div>
      </section>

      {/* For creators */}
      <section id="creators" className="full-bleed scroll-mt-20 bg-ink py-20 text-sand">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <div><Eyebrow light>{c.creatorEyebrow}</Eyebrow><Title light>{c.creatorTitle}</Title></div>
            <p className="text-sand/75 md:text-lg">{c.creatorText}</p>
          </div>
          {creatorMedia && <SiteMedia url={creatorMedia} alt={c.creatorTitle} className="mt-10 aspect-[16/7] w-full rounded-3xl object-cover" />}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.creatorItems.map((it) => (
              <div key={it.title} className="rounded-3xl border border-sand/15 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-ink"><Icon name={it.icon} /></div>
                <h3 className="mt-5 text-lg font-medium text-cream">{it.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-sand/70">{it.text}</p>
              </div>
            ))}
          </div>
          <Link className="btn-sand mt-10 px-7 py-3" href="/signup?role=blogger">{c.ctaCreator}</Link>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 py-20">
        <div className="max-w-2xl"><Eyebrow>{c.howEyebrow}</Eyebrow><Title>{c.howTitle}</Title></div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[[c.howBizLabel, c.howBiz], [c.howCreatorLabel, c.howCreator]].map(([label, steps]) => (
            <div key={label as string} className="rounded-3xl border border-ink/10 bg-white p-7">
              <div className="text-sm font-medium text-ink/50">{label as string}</div>
              <ol className="mt-5 space-y-5">
                {(steps as string[]).map((s, i) => (
                  <li key={s} className="flex gap-4">
                    <span className="font-serif text-3xl leading-none text-ink/30">{num(i + 1)}</span>
                    <span className="pt-1">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery: photos and videos the owner adds on the "Images & prices" page */}
      {gallery.length > 0 && (
        <section id="gallery" className="scroll-mt-20 py-16" data-testid="home-gallery">
          <Title>{settings[`gallery_title_${lang}`]?.trim() || (lang === "ar" ? "من حملاتنا" : "From our campaigns")}</Title>
          <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
            {gallery.map((g) => {
              const cap = lang === "ar" ? g.caption_ar : g.caption_en;
              return (
                <figure key={g.url} className="w-[78%] shrink-0 snap-center sm:w-auto">
                  <SiteMedia url={g.url} alt={cap} className="aspect-[4/5] w-full rounded-3xl bg-stone object-cover" />
                  {cap && <figcaption className="mt-3 text-sm text-ink/70">{cap}</figcaption>}
                </figure>
              );
            })}
          </div>
        </section>
      )}

      {/* Campaign types */}
      <section className="full-bleed bg-stone/50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="max-w-2xl"><Eyebrow>{c.typesEyebrow}</Eyebrow><Title>{c.typesTitle}</Title></div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {c.types.map((x) => (
              <div key={x.title} className="bg-cream p-6">
                <h3 className="font-serif text-2xl">{x.title}</h3>
                <p className="mt-2 text-sm text-ink/65">{x.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why micro-influencers + example */}
      <section className="grid gap-12 py-20 lg:grid-cols-2">
        <div>
          <Eyebrow>{c.whyEyebrow}</Eyebrow><Title>{c.whyTitle}</Title>
          <div className="mt-10 space-y-6">
            {c.whyItems.map((it) => (
              <div key={it.title} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-sand"><Icon name={it.icon} /></div>
                <div><h3 className="font-medium">{it.title}</h3><p className="mt-1 text-sm leading-relaxed text-ink/65">{it.text}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-ink p-8 text-sand">
          <Eyebrow light>{c.exampleEyebrow}</Eyebrow>
          <h3 className="mt-3 font-serif text-3xl text-cream">{c.exampleTitle}</h3>
          <p className="mt-4 text-sm leading-relaxed text-sand/75">{c.exampleText}</p>
          <div className="mt-6 divide-y divide-sand/15 rounded-2xl border border-sand/15">
            {c.exampleRows.map(([k, v]) => (
              <div key={k} className="flex justify-between px-4 py-3 text-sm"><span>{k}</span><span>{v}</span></div>
            ))}
            <div className="flex justify-between px-4 py-3 font-medium text-cream"><span>{c.exampleTotal[0]}</span><span>{c.exampleTotal[1]}</span></div>
          </div>
          <p className="mt-3 text-xs text-sand/50">{c.exampleNote}</p>
        </div>
      </section>

      <Pricing lang={lang} packages={readPackages(settings)} features={readFeatures(settings, lang)} role={(await getMe()).profile?.role ?? null} />

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 py-10">
        <div className="max-w-2xl"><Eyebrow>{c.faqEyebrow}</Eyebrow><Title>{c.faqTitle}</Title></div>
        <div className="mt-10 divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white">
          {c.faq.map((f) => (
            <details key={f.q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}<span className="text-xl text-ink/40 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mt-16 rounded-[2rem] bg-ink px-6 py-16 text-center text-sand">
        <h2 className="font-serif text-4xl text-cream md:text-5xl">{c.finalTitle}</h2>
        <p className="mt-4 text-sand/75">{c.finalText}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link className="btn-sand px-7 py-3" href="/signup?role=business">{c.ctaBusiness}</Link>
          <Link className="btn-outline-light px-7 py-3" href="/signup?role=blogger">{c.ctaCreator}</Link>
        </div>
      </section>
    </div>
  );
}
