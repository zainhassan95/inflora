import { requireSuper } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { getHomeContent } from "@/lib/home-content";
import { TEXT_FIELDS, readTheme, textKey } from "@/lib/theme";
import AdminNotice from "../AdminNotice";
import ThemeEditor from "./ThemeEditor";
import { resetTheme, saveTheme } from "./actions";

export default async function ThemePage({ searchParams }: { searchParams: Promise<{ saved?: string; reset?: string; error?: string }> }) {
  await requireSuper();
  const lang = await getLang();
  const sp = await searchParams;
  const s = await getSettings();
  const ar = getHomeContent("ar"), en = getHomeContent("en");
  const texts = Object.fromEntries(TEXT_FIELDS.flatMap((f) => [[textKey(f, "ar"), s[textKey(f, "ar")] ?? ""], [textKey(f, "en"), s[textKey(f, "en")] ?? ""]]));
  const defaults = Object.fromEntries(TEXT_FIELDS.flatMap((f) => [[textKey(f, "ar"), ar[f]], [textKey(f, "en"), en[f]]]));
  const L = lang === "ar";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="h1 mb-1">{L ? "الثيم" : "Theme"}</h1>
        <p className="max-w-3xl text-sm text-ink/60">{L ? "غيّر ألوان الموقع والخط وخلفية الواجهة الرئيسية ونصوصها. التغييرات تظهر في الموقع خلال ثوانٍ بعد الحفظ." : "Change the website's colours, font, and the homepage hero background and texts. Changes show on the site within seconds of saving."}</p>
      </div>
      <AdminNotice saved={sp.saved || sp.reset} error={sp.error} savedText={sp.reset ? (L ? "رجع الثيم للتصميم الأصلي." : "The theme is back to the original design.") : (L ? "تم حفظ الثيم. افتح الموقع لتشوف التغيير." : "Theme saved. Open the website to see it.")} />
      <ThemeEditor lang={lang} theme={readTheme(s)} texts={texts} defaults={defaults} save={saveTheme} reset={resetTheme} />
    </div>
  );
}
