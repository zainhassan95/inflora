import Link from "next/link";
import { getLang } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";

/** A one-line message at the top of every page, set by the admin in /admin/settings. Hidden when empty. */
export default async function AnnouncementBar() {
  const [s, lang] = await Promise.all([getSettings(), getLang()]);
  const text = (lang === "ar" ? s.announcement_ar : s.announcement_en) || s.announcement_ar || s.announcement_en;
  if (!text) return null;
  const inner = <span className="block truncate">{text}</span>;
  return (
    <div className="bg-sand px-4 py-2 text-center text-sm text-ink" data-testid="announcement">
      {s.announcement_link ? <Link href={s.announcement_link} className="hover:underline">{inner}</Link> : inner}
    </div>
  );
}
