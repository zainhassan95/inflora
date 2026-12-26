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
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontHref(theme.font)} />
        <style dangerouslySetInnerHTML={{ __html: themeCss(settings) }} />
      </head>
      <body className="min-h-screen bg-cream text-ink antialiased">{children}<Suspense fallback={null}><ChatWidget lang={lang} whatsapp={(settings.contact_whatsapp ?? "").replace(/[^0-9]/g, "")} /></Suspense></body>
    </html>
  );
}
