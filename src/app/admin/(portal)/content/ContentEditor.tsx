"use client";
import { useState } from "react";
import SubmitButton from "@/components/SubmitButton";
import MediaUpload from "@/components/MediaUpload";
import type { GalleryItem, HomeCard, Package } from "@/lib/site-media";

type Initial = { cards: HomeCard[]; cardsMode: "auto" | "cards"; niches: { key: string; label: string }[]; packages: Package[]; features_ar: string; features_en: string; gallery: GalleryItem[]; gallery_title_ar: string; gallery_title_en: string; media_biz: string; media_creator: string };

export default function ContentEditor({ lang, initial, save }: { lang: "ar" | "en"; initial: Initial; save: (f: FormData) => Promise<void> }) {
  const L = lang === "ar";
  const [cards, setCards] = useState(initial.cards);
  const [packages, setPackages] = useState(initial.packages);
  const [gallery, setGallery] = useState(initial.gallery);
  const [biz, setBiz] = useState(initial.media_biz);
  const [creator, setCreator] = useState(initial.media_creator);
  const setPkg = (i: number, patch: Partial<Package>) => setPackages(packages.map((p, j) => (j === i ? { ...p, ...patch } : patch.popular ? { ...p, popular: false } : p)));
  const setItem = (i: number, patch: Partial<GalleryItem>) => setGallery(gallery.map((g, j) => (j === i ? { ...g, ...patch } : g)));
  const move = (i: number, d: number) => { const g = [...gallery]; const [x] = g.splice(i, 1); g.splice(i + d, 0, x); setGallery(g); };
  const busyUploads = gallery.some((g) => !g.url);

  return (
    <form action={save} className="space-y-6">
      <input type="hidden" name="pricing_packages" value={JSON.stringify(packages)} />
      <input type="hidden" name="home_cards" value={JSON.stringify(cards)} />

      {/* Homepage cards */}
      <section className="card space-y-4" data-testid="cards-editor">
        <div><h2 className="h2 mb-0">{L ? "بطاقات الواجهة الرئيسية" : "Homepage cards"}</h2><p className="text-sm text-ink/60">{L ? "البطاقات تحت البحث في أعلى الصفحة الرئيسية (من ١ إلى ٨، كل ٤ في صف). اختر الاهتمام لكل بطاقة وارفع صورة لها (بدون صورة تظهر أيقونة)." : "The cards under the search at the top of the homepage (1 to 8, four per row). Choose an interest for each card and upload an image (without one, an icon shows)."}</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-ink/10 p-3" data-testid={`card-${i}`}>
              <div className="flex items-center justify-between">
                <label className="label mb-0">{L ? `البطاقة ${i + 1}` : `Card ${i + 1}`}</label>
                {cards.length > 1 && <button type="button" className="text-xs text-red-700 underline" data-testid={`remove-card-${i}`} onClick={() => setCards(cards.filter((_, j) => j !== i))}>{L ? "حذف" : "Remove"}</button>}
              </div>
              <select value={c.niche} onChange={(e) => setCards(cards.map((x, j) => (j === i ? { ...x, niche: e.target.value } : x)))} className="input" data-testid={`card-niche-${i}`}>
                {initial.niches.map((n) => <option key={n.key} value={n.key}>{n.label}</option>)}
              </select>
              <MediaUpload value={c.image} kind="image" lang={lang} testId={`card-image-${i}`} onChange={(url) => setCards(cards.map((x, j) => (j === i ? { ...x, image: url } : x)))} />
            </div>
          ))}
        </div>
        {cards.length < 8 && (
          <button type="button" className="btn-outline" data-testid="add-card" onClick={() => setCards([...cards, { niche: initial.niches.find((n) => !cards.some((c) => c.niche === n.key))?.key ?? initial.niches[0].key, image: "" }])}>
            + {L ? "إضافة بطاقة" : "Add card"}
          </button>
        )}
        <fieldset className="space-y-2 rounded-xl bg-stone/60 p-3 text-sm">
          <label className="flex items-start gap-2"><input type="radio" name="home_cards_mode" value="auto" defaultChecked={initial.cardsMode === "auto"} className="mt-1 accent-ink" /><span>{L ? "تلقائي: لما ينضم بلوقرز بصور، تظهر صورهم مكان البطاقات" : "Automatic: once influencers with photos join, their photos take the cards' place"}</span></label>
          <label className="flex items-start gap-2"><input type="radio" name="home_cards_mode" value="cards" defaultChecked={initial.cardsMode === "cards"} className="mt-1 accent-ink" data-testid="cards-always" /><span>{L ? "اعرض بطاقاتي دائماً" : "Always show my cards"}</span></label>
        </fieldset>
      </section>
      <input type="hidden" name="home_gallery" value={JSON.stringify(gallery.filter((g) => g.url))} />

      {/* Prices */}
      <section className="card space-y-4" data-testid="pricing-editor">
        <div><h2 className="h2 mb-0">{L ? "أسعار الباقات" : "Package prices"}</h2><p className="text-sm text-ink/60">{L ? "عدد البلوقرز والسعر بالدينار لكل باقة. سعر البلوقر الواحد ونسبة التوفير تُحسب تلقائياً." : "Number of influencers and the price in KD for each package. The price per influencer and the saving are worked out for you."}</p></div>
        <div className="space-y-2">
          {packages.map((p, i) => (
            <div key={i} className="flex flex-wrap items-end gap-3 rounded-xl border border-ink/10 p-3" data-testid={`pkg-row-${i}`}>
              <div className="w-32"><label className="label">{L ? "عدد البلوقرز" : "Influencers"}</label><input type="number" min={1} required value={p.n || ""} onChange={(e) => setPkg(i, { n: Number(e.target.value) })} className="input" dir="ltr" data-testid={`pkg-n-${i}`} /></div>
              <div className="w-32"><label className="label">{L ? "السعر (د.ك)" : "Price (KD)"}</label><input type="number" min={0} step="0.001" required value={Number.isFinite(p.price) ? p.price : ""} onChange={(e) => setPkg(i, { price: Number(e.target.value) })} className="input" dir="ltr" data-testid={`pkg-price-${i}`} /></div>
              <span className="pb-3 text-xs text-ink/55">{p.n > 0 ? `${(p.price / p.n).toFixed(2)} ${L ? "د.ك للبلوقر" : "KD each"}` : ""}</span>
              <label className="flex items-center gap-2 pb-3 text-sm"><input type="radio" name="popular_pick" checked={!!p.popular} onChange={() => setPkg(i, { popular: true })} className="accent-ink" />{L ? "الأكثر طلباً" : "Most popular"}</label>
              {packages.length > 1 && <button type="button" onClick={() => setPackages(packages.filter((_, j) => j !== i))} className="ms-auto pb-3 text-xs text-red-700 underline">{L ? "حذف" : "Delete"}</button>}
            </div>
          ))}
        </div>
        {packages.length < 6 && <button type="button" onClick={() => setPackages([...packages, { n: 0, price: 0 }])} className="btn-outline" data-testid="add-package">+ {L ? "إضافة باقة" : "Add package"}</button>}
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{L ? "مميزات الباقات · عربي (سطر لكل ميزة)" : "Package features · Arabic (one per line)"}</label><textarea name="pricing_features_ar" defaultValue={initial.features_ar} rows={4} dir="rtl" className="input" placeholder={"بريف وملفات لكل حملة\nاختيار البلوقرز حسب الاهتمام\nإشعارات وقبول مباشر\nتحليلات لحملاتك"} /></div>
          <div><label className="label">{L ? "مميزات الباقات · English (one per line)" : "Package features · English (one per line)"}</label><textarea name="pricing_features_en" defaultValue={initial.features_en} rows={4} dir="ltr" className="input" placeholder={"Brief and files for every campaign\nPick influencers by interest\nLive notifications and answers\nAnalytics for your campaigns"} /></div>
        </div>
      </section>

      {/* Section media */}
      <section className="card space-y-4">
        <div><h2 className="h2 mb-0">{L ? "صور أو فيديو للأقسام" : "Section images or videos"}</h2><p className="text-sm text-ink/60">{L ? "صورة أو فيديو عريض يظهر في قسم البراندات وقسم البلوقرز في الصفحة الرئيسية." : "A wide image or video shown in the brands section and the creators section of the homepage."}</p></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{L ? "قسم البراندات" : "Brands section"}</label><MediaUpload name="media_biz" value={biz} onChange={setBiz} lang={lang} testId="upload-biz" /></div>
          <div><label className="label">{L ? "قسم البلوقرز" : "Creators section"}</label><MediaUpload name="media_creator" value={creator} onChange={setCreator} lang={lang} testId="upload-creator" /></div>
        </div>
      </section>

      {/* Gallery */}
      <section className="card space-y-4" data-testid="gallery-editor">
        <div><h2 className="h2 mb-0">{L ? "معرض الصور والفيديو" : "Photo & video gallery"}</h2><p className="text-sm text-ink/60">{L ? "قسم جديد في الصفحة الرئيسية لصور وفيديوهات من حملاتك. يظهر فقط إذا أضفت ملفات." : "A homepage section for photos and videos from your campaigns. It only shows once you add files."}</p></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{L ? "عنوان القسم · عربي" : "Section title · Arabic"}</label><input name="gallery_title_ar" defaultValue={initial.gallery_title_ar} placeholder="من حملاتنا" dir="rtl" className="input" /></div>
          <div><label className="label">{L ? "عنوان القسم · English" : "Section title · English"}</label><input name="gallery_title_en" defaultValue={initial.gallery_title_en} placeholder="From our campaigns" dir="ltr" className="input" /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((g, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-ink/10 p-3" data-testid={`gallery-item-${i}`}>
              <MediaUpload value={g.url} onChange={(url) => (url ? setItem(i, { url }) : setGallery(gallery.filter((_, j) => j !== i)))} lang={lang} testId={`gallery-upload-${i}`} />
              <input value={g.caption_ar} onChange={(e) => setItem(i, { caption_ar: e.target.value })} placeholder={L ? "وصف قصير (عربي، اختياري)" : "Short caption (Arabic, optional)"} dir="rtl" className="input" />
              <input value={g.caption_en} onChange={(e) => setItem(i, { caption_en: e.target.value })} placeholder={L ? "وصف قصير (English، اختياري)" : "Short caption (English, optional)"} dir="ltr" className="input" />
              <div className="flex gap-3 text-xs">
                {i > 0 && <button type="button" onClick={() => move(i, -1)} className="underline">{L ? "قبل" : "Earlier"}</button>}
                {i < gallery.length - 1 && <button type="button" onClick={() => move(i, 1)} className="underline">{L ? "بعد" : "Later"}</button>}
                <button type="button" onClick={() => setGallery(gallery.filter((_, j) => j !== i))} className="ms-auto text-red-700 underline">{L ? "حذف" : "Delete"}</button>
              </div>
            </div>
          ))}
          {gallery.length < 24 && !busyUploads && (
            <button type="button" onClick={() => setGallery([...gallery, { url: "", caption_ar: "", caption_en: "" }])} className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-ink/25 text-sm text-ink/70 hover:bg-stone/60" data-testid="add-gallery">
              + {L ? "إضافة صورة أو فيديو" : "Add image or video"}
            </button>
          )}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <SubmitButton data-testid="save-content">{L ? "حفظ" : "Save"}</SubmitButton>
        <a href="/" target="_blank" className="btn-outline">{L ? "عرض الموقع" : "View website"}</a>
      </div>
    </form>
  );
}
