import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dashboard", "/campaigns", "/bloggers", "/analytics", "/notifications", "/onboarding", "/auth", "/reset-password", "/forgot-password", "/api"],
    }],
    sitemap: "https://getinflora.com/sitemap.xml",
    host: "https://getinflora.com",
  };
}
