"use client";
import { useState } from "react";
import SubmitButton from "@/components/SubmitButton";
import MediaUpload from "@/components/MediaUpload";
import { FONTS, HERO_STYLES, THEME_DEFAULTS, TEXT_FIELDS, fontHref, textKey, type HeroStyle } from "@/lib/theme";

type Theme = { ink: string; sand: string; stone: string; font: string; heroStyle: HeroStyle; heroImage: string; heroVideo: string };
type Props = { lang: "ar" | "en"; theme: Theme; texts: Record<string, string>; defaults: Record<string, string>; save: (f: FormData) => Promise<void>; reset: () => Promise<void> };

const PRESETS = [
  { name: { ar: "إنفلورا (الأصلي)", en: "Inflora (original)" }, ink: THEME_DEFAULTS.theme_ink, sand: THEME_DEFAULTS.theme_sand, stone: THEME_DEFAULTS.theme_stone },
  { name: { ar: "كحلي", en: "Navy" }, ink: "#16213a", sand: "#e3d5b8", stone: "#eef0f4" },
  { name: { ar: "عنابي", en: "Burgundy" }, ink: "#3a1420", sand: "#ecd3c4", stone: "#f4eeec" },
  { name: { ar: "بنفسجي", en: "Plum" }, ink: "#2a1c3a", sand: "#dccff0", stone: "#f1eef5" },
  { name: { ar: "أسود", en: "Black" }, ink: "#111111", sand: "#e8e2d6", stone: "#f0efec" },
];

export default function ThemeEditor({ lang, theme, texts, defaults, save, reset }: Props) {
  const L = lang === "ar";
  const [c, setC] = useState({ ink: theme.ink, sand: theme.sand, stone: theme.stone });
  const [font, setFont] = useState(theme.font);
  const [hero, setHero] = useState<HeroStyle>(theme.heroStyle);
  const [image, setImage] = useState(theme.heroImage);
  const [video, setVideo] = useState(theme.heroVideo);
  const [tx, setTx] = useState(texts);
  const [previewLang, setPreviewLang] = useState<"ar" | "en">(lang);
  const val = (f: string) => tx[textKey(f, previewLang)]?.trim() || defaults[textKey(f, previewLang)];

  const heroBg: React.CSSProperties =
    hero === "image" && image ? { backgroundImage: `linear-gradient(rgb(0 0 0/.55),rgb(0 0 0/.65)),url("${image}")`, backgroundSize: "cover", backgroundPosition: "center" }
    : hero === "glow" ? { backgroundImage: `radial-gradient(70% 80% at 50% 0%, color-mix(in srgb, ${c.sand} 30%, transparent), transparent 70%)` }
    : hero === "gradient" ? { backgroundImage: `radial-gradient(60% 70% at 85% 0%, color-mix(in srgb, ${c.sand} 16%, transparent), transparent 70%), radial-gradient(55% 60% at 10% 100%, color-mix(in srgb, color-mix(in srgb, ${c.ink} 45%, #6fa58c) 45%, transparent), transparent 70%)` }
    : {};
  const heroNames: Record<HeroStyle, string> = { gradient: L ? "تدرّج" : "Gradient", glow: L ? "توهّج" : "Glow", solid: L ? "لون واحد" : "Solid", image: L ? "صورة" : "Image", video: L ? "فيديو" : "Video" };
  const colorNames = { ink: L ? "اللون الأساسي (الداكن)" : "Main colour (dark)", sand: L ? "لون التمييز (الفاتح)" : "Accent colour (light)", stone: L ? "لون الخلفيات الهادئة" : "Soft background colour" };
  const fieldNames: Record<string, string> = { heroEyebrow: L ? "السطر الصغير فوق العنوان" : "Small line above the title", heroTitle: L ? "العنوان الرئيسي" : "Main headline", heroText: L ? "النص تحت العنوان" : "Text under the headline", ctaBusiness: L ? "زر البراندات" : "Brands button", ctaCreator: L ? "زر البلوقرز" : "Creators button" };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_440px]">
      {/* Every font option is loaded so the picker and preview show them */}
      {FONTS.map((f) => <link key={f} rel="stylesheet" href={fontHref(f)} />)}
      <form action={save} className="space-y-6">
        <section className="card space-y-4">
          <h2 className="h2 mb-0">{L ? "الألوان" : "Colours"}</h2>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button type="button" key={p.ink} onClick={() => setC({ ink: p.ink, sand: p.sand, stone: p.stone })} data-testid={`preset-${p.name.en}`}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${c.ink === p.ink ? "border-ink" : "border-ink/15"}`}>
                <span className="flex"><span className="h-4 w-4 rounded-full" style={{ background: p.ink }} /><span className="-ms-1 h-4 w-4 rounded-full border border-white" style={{ background: p.sand }} /></span>{p.name[lang]}
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {(["ink", "sand", "stone"] as const).map((k) => (
              <div key={k}>
                <label className="label">{colorNames[k]}</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-ink/15 bg-white p-1" aria-label={colorNames[k]} />
                  <input name={`theme_${k}`} value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} pattern="#[0-9a-fA-F]{6}" dir="ltr" className="input font-mono" data-testid={`color-${k}`} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card space-y-4">
          <h2 className="h2 mb-0">{L ? "الخط" : "Font"}</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {FONTS.map((f) => (
              <label key={f} className={`cursor-pointer rounded-xl border p-3 ${font === f ? "border-ink bg-stone/60" : "border-ink/15"}`}>
                <input type="radio" name="theme_font" value={f} checked={font === f} onChange={() => setFont(f)} className="sr-only" />
                <span className="block text-lg font-bold" style={{ fontFamily: `"${f}"` }}>إنفلورا Inflora</span>
                <span className="text-xs text-ink/55" dir="ltr">{f}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="card space-y-4">
          <h2 className="h2 mb-0">{L ? "خلفية الواجهة الرئيسية" : "Homepage hero background"}</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {HERO_STYLES.map((h) => (
              <label key={h} className={`cursor-pointer rounded-xl border p-2 text-center text-sm ${hero === h ? "border-ink" : "border-ink/15"}`}>
                <input type="radio" name="theme_hero_style" value={h} checked={hero === h} onChange={() => setHero(h)} className="sr-only" data-testid={`hero-${h}`} />
                <span className="mb-2 block h-12 rounded-lg" style={{ backgroundColor: c.ink, ...(h === "image" ? (image ? { backgroundImage: `url("${image}")`, backgroundSize: "cover" } : {}) : h === hero ? heroBg : h === "glow" ? { backgroundImage: `radial-gradient(70% 80% at 50% 0%, color-mix(in srgb, ${c.sand} 30%, transparent), transparent 70%)` } : h === "gradient" ? { backgroundImage: `radial-gradient(60% 70% at 85% 0%, color-mix(in srgb, ${c.sand} 16%, transparent), transparent 70%)` } : {}) }} />
                {heroNames[h]}
              </label>
            ))}
          </div>
          {hero === "image" && (
            <div className="space-y-2 rounded-xl bg-stone/60 p-3">
              <input type="hidden" name="theme_hero_image_current" value={theme.heroImage} />
              <label className="label">{L ? "صورة الخلفية (حتى 5 ميجا، يفضل عرضية)" : "Background image (up to 5 MB, landscape works best)"}</label>
              <input type="file" name="theme_hero_image" accept="image/*" className="block w-full min-w-0 max-w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-stone file:px-4 file:py-2 file:text-sm file:font-medium" data-testid="hero-image"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) setImage(URL.createObjectURL(f)); }} />
              {theme.heroImage && <label className="flex items-center gap-2 text-xs text-ink/60"><input type="checkbox" name="remove_hero_image" /> {L ? "إزالة الصورة الحالية" : "Remove the current image"}</label>}
              <p className="text-xs text-ink/55">{L ? "نضيف طبقة داكنة فوق الصورة حتى يبقى النص واضحاً." : "A dark layer goes over the image so the text stays readable."}</p>
            </div>
          )}
          {hero !== "image" && <input type="hidden" name="theme_hero_image_current" value={theme.heroImage} />}
          <div className={hero === "video" ? "space-y-2 rounded-xl bg-stone/60 p-3" : "hidden"}>
            <label className="label">{L ? "فيديو الخلفية (قصير وبدون صوت، حتى 50 ميجا)" : "Background video (short, no sound needed, up to 50 MB)"}</label>
            <MediaUpload name="theme_hero_video" value={video} onChange={setVideo} kind="video" lang={lang} testId="hero-video-file" />
            <p className="text-xs text-ink/55">{L ? "يشتغل تلقائياً ومكتوم ومكرر، مع طبقة داكنة فوقه." : "It plays automatically, muted and on repeat, with a dark layer over it."}</p>
          </div>
        </section>

        <section className="card space-y-4">
          <div><h2 className="h2 mb-0">{L ? "نصوص الواجهة الرئيسية" : "Homepage texts"}</h2><p className="text-sm text-ink/60">{L ? "اترك الحقل فاضي لاستخدام النص الأصلي (الظاهر باللون الرمادي)." : "Leave a field empty to keep the original text (shown in grey)."}</p></div>
          {TEXT_FIELDS.map((f) => (
            <div key={f} className="grid gap-3 md:grid-cols-2">
              {(["ar", "en"] as const).map((l) => {
                const k = textKey(f, l), long = f === "heroText";
                const props = { name: k, value: tx[k] ?? "", placeholder: defaults[k], dir: l === "ar" ? "rtl" : "ltr", className: "input", onFocus: () => setPreviewLang(l), "data-testid": `text-${k}`,
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setTx({ ...tx, [k]: e.target.value }) };
                return (
                  <div key={l}>
                    <label className="label">{fieldNames[f]} · {l === "ar" ? "عربي" : "English"}</label>
                    {long ? <textarea rows={3} {...props} /> : <input {...props} />}
                  </div>
                );
              })}
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton data-testid="save-theme">{L ? "حفظ الثيم" : "Save theme"}</SubmitButton>
          <a href="/" target="_blank" className="btn-outline">{L ? "عرض الموقع" : "View website"}</a>
          <button formAction={reset} formNoValidate className="ms-auto text-sm text-red-700 underline" data-testid="reset-theme"
            onClick={(e) => { if (!confirm(L ? "إرجاع كل الألوان والنصوص للتصميم الأصلي؟" : "Put all colours and texts back to the original design?")) e.preventDefault(); }}>
            {L ? "إرجاع للتصميم الأصلي" : "Reset to original"}
          </button>
        </div>
      </form>

      {/* Live preview */}
      <aside className="xl:sticky xl:top-24 xl:self-start">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">{L ? "معاينة مباشرة" : "Live preview"}</span>
          <div className="flex gap-1">
            {(["ar", "en"] as const).map((l) => <button type="button" key={l} onClick={() => setPreviewLang(l)} className={`rounded-full px-3 py-1 text-xs ${previewLang === l ? "bg-ink text-cream" : "bg-white"}`}>{l === "ar" ? "عربي" : "EN"}</button>)}
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white" style={{ fontFamily: `"${font}", system-ui` }} dir={previewLang === "ar" ? "rtl" : "ltr"} data-testid="theme-preview">
          <div className="flex items-center justify-between px-4 py-3" style={{ background: c.ink, color: c.sand }}>
            <span className="text-lg" style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }} dir="ltr">.inflora</span>
            <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: c.sand, color: c.ink }}>{previewLang === "ar" ? "إنشاء حساب" : "Sign up"}</span>
          </div>
          <div className="p-3">
            <div className="relative overflow-hidden rounded-2xl px-5 py-10 text-center" style={{ backgroundColor: c.ink, color: c.sand, ...heroBg }}>
              {hero === "video" && video && <><video src={video} className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline /><div className="absolute inset-0 bg-black/55" /></>}
              <div className="relative">
              <p className="text-[11px] opacity-75">{val("heroEyebrow")}</p>
              <p className="mt-2 text-3xl font-extrabold leading-tight text-white">{val("heroTitle")}</p>
              <p className="mx-auto mt-3 line-clamp-3 max-w-xs text-xs leading-relaxed opacity-80">{val("heroText")}</p>
              <div className="mx-auto mt-5 flex max-w-xs items-center gap-1 rounded-full bg-white p-1 text-start text-[11px] text-black/50">
                <span className="flex-1 px-2">{previewLang === "ar" ? "ما نوع البلوقرز؟" : "What kind of influencers?"}</span>
                <span className="rounded-full px-3 py-1.5 text-white" style={{ background: c.ink }}>{previewLang === "ar" ? "ابحث" : "Search"}</span>
              </div>
              </div>
            </div>
            <div className="mt-3 rounded-2xl p-4" style={{ background: c.stone, color: c.ink }}>
              <p className="text-sm font-bold">{previewLang === "ar" ? "الباقات" : "Packages"}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full px-4 py-2 text-xs font-medium text-white" style={{ background: c.ink }}>{val("ctaBusiness")}</span>
                <span className="rounded-full px-4 py-2 text-xs font-medium" style={{ background: c.sand, color: c.ink }}>{val("ctaCreator")}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
