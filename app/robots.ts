import type { MetadataRoute } from "next";
import { SEO_CONFIG, INDEXING_ENABLED } from "@/lib/seo/config";
export default function robots(): MetadataRoute.Robots {
 return { rules: INDEXING_ENABLED ? {userAgent:"*",allow:"/",disallow:["/admin", "/api/"]} : {userAgent:"*",disallow:"/"}, sitemap: SEO_CONFIG.siteUrl + "/sitemap.xml" };
}
