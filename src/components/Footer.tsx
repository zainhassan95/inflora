import Link from "next/link";
import { getT } from "@/lib/i18n";
import { getSettings, SOCIAL_KEYS, socialUrl } from "@/lib/settings";
import SocialIcon from "./SocialIcon";

export default async function Footer() {
  const { t } = await getT();
  const st = await getSettings();
  const socials = SOCIAL_KEYS.map((k) => ({ k, url: socialUrl(k, st[k] ?? "") })).filter((x) => x.url);
  const wa = (st.contact_whatsapp ?? "").replace(/[^0-9]/g, "");
  return (
    <footer className="mt-20 bg-ink text-sand">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div dir="ltr" className="md:col-span-1 rtl:text-right">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/inflora-lockup-light.png" alt="inflora — Where Influence Grows" className="h-20 w-auto rtl:ms-auto" />
          {(socials.length > 0 || wa) && (
            <div className="mt-5 flex flex-wrap gap-2 rtl:justify-end" data-testid="footer-socials">
              {wa && (
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="flex h-9 w-9 items-center justify-center rounded-full border border-sand/25 hover:bg-sand/10" data-testid="footer-whatsapp">
                  <SocialIcon name="whatsapp" />
                </a>
              )}
              {socials.map(({ k, url }) => (
                <a key={k} href={url!} target="_blank" rel="noreferrer" aria-label={t(`set_${k}`)} className="flex h-9 w-9 items-center justify-center rounded-full border border-sand/25 hover:bg-sand/10">
                  <SocialIcon name={k} />
                </a>
              ))}
            </div>
          )}
          {(wa || st.contact_phone || st.contact_email) && (
            <div className="mt-4 space-y-1 text-sm text-sand/80 rtl:text-right">
              {wa && <div><a className="hover:underline" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">WhatsApp <span dir="ltr">{st.contact_whatsapp}</span></a></div>}
              {st.contact_phone && <div><a className="hover:underline" href={`tel:${st.contact_phone.replace(/\s/g, "")}`}>{st.contact_phone}</a></div>}
              {st.contact_email && <div><a className="hover:underline" href={`mailto:${st.contact_email}`}>{st.contact_email}</a></div>}
            </div>
          )}
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-3 text-sand/60">{t("footerPlatform")}</div>
          <ul className="space-y-2">
            <li><Link className="hover:underline" href="/#businesses">{t("navBusinesses")}</Link></li>
            <li><Link className="hover:underline" href="/#creators">{t("navCreators")}</Link></li>
            <li><Link className="hover:underline" href="/#how">{t("navHow")}</Link></li>
            <li><Link className="hover:underline" href="/#pricing">{t("navPricing")}</Link></li>
            <li><Link className="hover:underline" href="/#faq">{t("navFaq")}</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-3 text-sand/60">{t("footerStart")}</div>
          <ul className="space-y-2">
            <li><Link className="hover:underline" href="/signup?role=business">{t("imBusiness")}</Link></li>
            <li><Link className="hover:underline" href="/signup?role=blogger">{t("imBlogger")}</Link></li>
            <li><Link className="hover:underline" href="/login">{t("login")}</Link></li>
            <li><Link className="hover:underline" href="/terms">{t("footerTerms")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sand/15 py-5 text-center text-xs text-sand/60">© {new Date().getFullYear()} Inflora · {t("footerKuwait")}</div>
    </footer>
  );
}
