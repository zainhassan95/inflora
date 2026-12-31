import Link from "next/link";
import { DEFAULT_PACKAGES, type Package } from "@/lib/site-media";

type Lang = "ar" | "en";

const T = {
  ar: {
    eyebrow: "الأسعار", title: "باقات بسيطة بسعر واضح",
    intro: "اختر عدد البلوقرز الذي تحتاجه. كلما زاد العدد قلّ سعر البلوقر الواحد.",
    influencers: "بلوقر", kd: "د.ك", per: "للبلوقر الواحد", popular: "الأكثر طلباً", save: "وفّر", cta: "ابدأ الآن", swipe: "← اسحب لرؤية كل الباقات →",
    includes: ["بريف وملفات لكل حملة", "اختيار البلوقرز حسب الاهتمام", "إشعارات وقبول مباشر", "تحليلات لحملاتك"],
    note: "الأسعار بالدينار الكويتي. المقابل الذي يحصل عليه البلوقر (قسيمة، هدية، منتج…) يقدّمه البراند بنفسه.",
  },
  en: {
    eyebrow: "Pricing", title: "Simple packages, clear prices",
    intro: "Choose how many influencers you need. The more you book, the less each one costs.",
    influencers: "influencers", kd: "KD", per: "per influencer", popular: "Most popular", save: "Save", cta: "Get started", swipe: "← Swipe to see all packages →",
    includes: ["Brief and files for every campaign", "Pick influencers by interest", "Live notifications and answers", "Analytics for your campaigns"],
    note: "Prices in Kuwaiti dinars. The reward each influencer gets (voucher, gift, product…) is given by the brand itself.",
  },
};

/** Home page pricing: four influencer packages for businesses. */
export default function Pricing({ lang, packages = DEFAULT_PACKAGES, features, role }: { lang: Lang; packages?: Package[]; features?: string[] | null; role?: string | null }) {
  const t = T[lang];
  const PACKAGES = packages;
  const includes = features?.length ? features : t.includes;
  const base = Math.max(...PACKAGES.map((p) => p.price / p.n));
  const num = (v: number, digits = 0) => v.toLocaleString(lang === "ar" ? "ar-KW" : "en", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (
    <section id="pricing" className="scroll-mt-20 py-20" data-testid="pricing">
      <div className="mx-auto max-w-2xl text-center">
        <div className="eyebrow">{t.eyebrow}</div>
        <h2 className="mt-3 font-serif text-4xl md:text-5xl">{t.title}</h2>
        <p className="mt-4 text-ink/65">{t.intro}</p>
      </div>
      <p className="mt-8 text-center text-xs text-ink/50 sm:hidden" aria-hidden="true">{t.swipe}</p>
      {/* Phones: one card at a time, swiped sideways. Larger screens: a grid. */}
      <div className={`-mx-4 mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 pt-4 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:p-0 ${PACKAGES.length >= 4 ? "lg:grid-cols-4" : PACKAGES.length === 3 ? "lg:grid-cols-3" : ""} [&::-webkit-scrollbar]:hidden`} data-testid="package-row">
        {PACKAGES.map((p) => {
          const per = p.price / p.n;
          const save = Math.round((1 - per / base) * 100);
          return (
            <div key={`${p.n}-${p.price}`} className={`relative flex w-[82%] shrink-0 snap-center flex-col rounded-3xl border p-6 sm:w-auto ${p.popular ? "border-ink bg-ink text-sand shadow-lg" : "border-ink/10 bg-white"}`} data-testid={`package-${p.n}`}>
              {p.popular && <span className="absolute -top-3 start-6 rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink">{t.popular}</span>}
              <div className={`font-serif text-5xl ${p.popular ? "text-cream" : ""}`}>{num(p.n)}</div>
              <div className={`text-sm ${p.popular ? "text-sand/70" : "text-ink/60"}`}>{t.influencers}</div>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className={`font-serif text-4xl ${p.popular ? "text-cream" : ""}`}>{num(p.price)}</span>
                <span className="text-sm">{t.kd}</span>
              </div>
              <div className={`mt-1 text-sm ${p.popular ? "text-sand/70" : "text-ink/60"}`}>
                {num(per, per % 1 ? 2 : 0)} {t.kd} {t.per}
                {save > 0 && <span className={`ms-2 rounded-full px-2 py-0.5 text-xs ${p.popular ? "bg-sand/15 text-sand" : "bg-stone text-ink"}`}>{t.save} {num(save)}%</span>}
              </div>
              <ul className={`mt-6 space-y-2 text-sm ${p.popular ? "text-sand/85" : "text-ink/70"}`}>
                {includes.map((x) => <li key={x} className="flex gap-2"><span aria-hidden="true">✓</span>{x}</li>)}
              </ul>
              <Link href={role === "business" ? `/campaigns/new?package=${p.n}` : role === "blogger" ? "/dashboard" : role === "admin" ? "/admin" : "/signup?role=business"} className="mt-auto pt-8" data-package-link={p.n}>
                <span className={`flex w-full justify-center ${p.popular ? "btn-sand" : "btn"}`}>{t.cta}</span>
              </Link>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-center text-xs text-ink/50">{t.note}</p>
    </section>
  );
}
