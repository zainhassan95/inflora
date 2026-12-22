import Link from "next/link";
import { getT } from "@/lib/i18n";

export default async function Footer() {
  const { t } = await getT();
  return (
    <footer className="mt-20 bg-ink text-sand">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div dir="ltr" className="md:col-span-1 rtl:text-right">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/inflora-lockup-light.png" alt="inflora — Where Influence Grows" className="h-20 w-auto rtl:ms-auto" />
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-3 text-sand/60">{t("footerPlatform")}</div>
          <ul className="space-y-2">
            <li><Link className="hover:underline" href="/#businesses">{t("navBusinesses")}</Link></li>
            <li><Link className="hover:underline" href="/#creators">{t("navCreators")}</Link></li>
            <li><Link className="hover:underline" href="/#how">{t("navHow")}</Link></li>
            <li><Link className="hover:underline" href="/#faq">{t("navFaq")}</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-3 text-sand/60">{t("footerStart")}</div>
          <ul className="space-y-2">
            <li><Link className="hover:underline" href="/signup?role=business">{t("imBusiness")}</Link></li>
            <li><Link className="hover:underline" href="/signup?role=blogger">{t("imBlogger")}</Link></li>
            <li><Link className="hover:underline" href="/login">{t("login")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sand/15 py-5 text-center text-xs text-sand/60">© {new Date().getFullYear()} Inflora · {t("footerKuwait")}</div>
    </footer>
  );
}
