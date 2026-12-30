import type { MetadataRoute } from "next";
import { SEO_CONFIG, INDEXING_ENABLED } from "@/lib/seo/config";

export default function robots(): MetadataRoute.Robots {
  const sitemap = `${SEO_CONFIG.siteUrl}/sitemap.xml`;

  if (!INDEXING_ENABLED) {
    return {
      rules: { userAgent: "*", disallow: "/" },
      sitemap,
    };
  }

  return {
    rules: [
      // Traditional & AI search-indexing crawlers: allow public site, block private routes
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/"],
      },
      {
        userAgent: ["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot"],
        allow: "/",
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap,
    host: SEO_CONFIG.siteUrl,
  };
}
