import type { Metadata } from "next";
import "./globals.css";
import { Suspense } from "react";
import ChatWidget from "@/components/ChatWidget";
import { getLang } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { fontHref, readTheme, themeCss } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Inflora · Where Influence Grows",
  description: "The micro-influencer campaign platform for Kuwait. منصة حملات المايكرو إنفلونسرز في الكويت.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://getinflora.com"),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);
  const theme = readTheme(settings);
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} translate="no">
      <head>
        {/* The site is already in Arabic and English: browser auto-translate rewrites the page and crashes it */}
        <meta name="google" content="notranslate" />
        {/* Phones turn numbers into call links by themselves: keep them as plain text */}
        <meta name="format-detection" content="telephone=no" />
        {/* Report browser errors so a crash on someone's phone can be found */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){var n=0;function s(m,st){if(n++>4||!m)return;try{navigator.sendBeacon("/api/client-error",JSON.stringify({message:String(m),stack:st?String(st):"",url:location.href}))}catch(e){}}window.addEventListener("error",function(e){var t=e.target;if(t&&t!==window&&t.src!==undefined){if(String(t.src).indexOf("/_next/")>-1)s("load failed: "+t.src);return}s(e.message,e.error&&e.error.stack)},true);window.addEventListener("unhandledrejection",function(e){var r=e.reason||{};s("[promise] "+(r.message||r),r.stack)})})();` }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontHref(theme.font)} />
        <style dangerouslySetInnerHTML={{ __html: themeCss(settings) }} />
      </head>
      <body className="min-h-screen bg-cream text-ink antialiased">{children}<Suspense fallback={null}><ChatWidget lang={lang} whatsapp={(settings.contact_whatsapp ?? "").replace(/[^0-9]/g, "")} /></Suspense></body>
    </html>
  );
}
