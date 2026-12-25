import type { MetadataRoute } from "next";
import { NICHES } from "@/lib/i18n";

const SITE = "https://getinflora.com";

/** The public pages Google should know about. Account and admin pages are private and left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/search`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    ...NICHES.map((n) => ({ url: `${SITE}/search?interest=${n}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: `${SITE}/signup?role=business`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/signup?role=blogger`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
