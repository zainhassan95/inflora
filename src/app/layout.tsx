import type { Metadata } from "next";
import "./globals.css";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Inflora · Where Influence Grows",
  description: "The micro-influencer campaign platform for Kuwait. منصة حملات المايكرو إنفلونسرز في الكويت.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://inflora-kw.netlify.app"),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-cream text-ink antialiased">
        <AnnouncementBar />
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
