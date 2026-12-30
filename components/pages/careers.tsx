import type { Metadata } from "next";
import { getJobsData, getSettingsData } from "@/lib/db-helpers";
import { buildBreadcrumbSchema, safeJsonLd } from "@/lib/json-ld";
import { buildPageMetadata, SEO_CONFIG } from "@/lib/seo";
import { CareersView } from "@/components/careers/CareersView";
import type { Job } from "@/lib/types";

const siteUrl = SEO_CONFIG.siteUrl;

export const metadata: Metadata = buildPageMetadata({
  title: "Careers — Build Your Future With Us",
  description:
    "Build your future with Nexmool. Explore open roles in engineering, design, and product, learn about our mission, culture, benefits, and hiring process.",
  ogDescription:
    "Explore open engineering, design, and product roles at Nexmool. Remote-friendly culture, high ownership, and real-world impact.",
  ogAlt: "Careers at Nexmool",
  path: "/careers",
});

export default async function CareersPage() {
  const [jobs, settings] = await Promise.all([getJobsData(), getSettingsData()]);

  const companyInfo = {
    siteName: settings?.siteName || SEO_CONFIG.siteName,
    description:
      settings?.description ||
      "A product-engineering agency that ships web apps, mobile apps, ERP/SaaS systems, and AI automation for startups and growing businesses.",
    aboutSubtitle:
      settings?.about?.subtitle ||
      "We build scalable, maintainable software that solves real business problems.",
    mission:
      settings?.about?.mission ||
      "To empower businesses by building mission-critical software solutions with uncompromising engineering rigor.",
    vision:
      settings?.about?.vision ||
      "To be the premier engineering partner for visionary founders and forward-thinking enterprises worldwide.",
    story:
      settings?.about?.story ||
      "Founded by engineers who spent years architecting high-traffic distributed systems, we believe code quality and business velocity go hand in hand.",
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: siteUrl },
    { name: "Careers", url: `${siteUrl}/careers` },
  ]);

  // CollectionPage + ItemList on the listing page (JobPosting belongs only on /careers/[slug])
  const careersSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Careers at ${SEO_CONFIG.siteName}`,
    description:
      "Open remote engineering, QA, and DevOps roles and internships at Nexmool.",
    url: `${siteUrl}/careers`,
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: (jobs || []).map((job: Job, idx: number) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: job.title,
        url: `${siteUrl}/careers/${job.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(careersSchema) }}
      />
      <CareersView initialJobs={jobs} company={companyInfo} />
    </>
  );
}
