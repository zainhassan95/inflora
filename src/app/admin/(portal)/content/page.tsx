import { requireSuper } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { cardsMode, mediaUrl, readCards, readGallery, readPackages } from "@/lib/site-media";
import { NICHES, t } from "@/lib/i18n";
import AdminNotice from "../AdminNotice";
import ContentEditor from "./ContentEditor";
import { saveContent } from "./actions";

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireSuper();
  const lang = await getLang();
  const sp = await searchParams;
  const s = await getSettings();
  const L = lang === "ar";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="h1 mb-1">{L ? "الصور والأسعار" : "Images & prices"}</h1>
        <p className="max-w-3xl text-sm text-ink/60">{L ? "عدّل أسعار الباقات، وأضف صوراً وفيديوهات للصفحة الرئيسية. التغييرات تظهر في الموقع خلال ثوانٍ بعد الحفظ." : "Edit the package prices and add images and videos to the homepage. Changes show on the site within seconds of saving."}</p>
      </div>
      <AdminNotice saved={sp.saved} error={sp.error} savedText={L ? "تم الحفظ. افتح الموقع لتشوف التغيير." : "Saved. Open the website to see it."} />
      <ContentEditor
        lang={lang}
        save={saveContent}
        initial={{
          cards: readCards(s, NICHES), cardsMode: cardsMode(s), niches: NICHES.map((n) => ({ key: n, label: t(lang, `n_${n}`) })),
          packages: readPackages(s),
          features_ar: s.pricing_features_ar ?? "", features_en: s.pricing_features_en ?? "",
          gallery: readGallery(s), gallery_title_ar: s.gallery_title_ar ?? "", gallery_title_en: s.gallery_title_en ?? "",
          media_biz: mediaUrl(s, "media_biz"), media_creator: mediaUrl(s, "media_creator"),
        }}
      />
    </div>
  );
}
