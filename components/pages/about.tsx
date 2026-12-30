import type { Metadata } from "next";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { PageHero } from "@/components/layout/PageHero";
import { getSettingsData } from "@/lib/db-helpers";
import { buildBreadcrumbSchema, safeJsonLd } from "@/lib/json-ld";
import { buildPageMetadata, SEO_CONFIG } from "@/lib/seo";

const siteUrl = SEO_CONFIG.siteUrl;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsData();
  const title = `About ${SEO_CONFIG.siteName} — Custom Software & ERP Engineering`;
  const description =
    settings?.about?.subtitle ||
    SEO_CONFIG.defaultDescription;

  return buildPageMetadata({
    title,
    description,
    ogDescription: description,
    ogAlt: title,
    path: "/about",
    keywords: [
      SEO_CONFIG.siteName,
      "about Nexmool",
      "custom software development company",
      "ERP software engineering",
      "web application development",
      "mobile app development",
      "cloud and DevOps services",
    ],
  });
}

export default async function AboutPage() {
  const settings = await getSettingsData();
  const aboutSubtitle =
    settings?.about?.subtitle ||
    `${SEO_CONFIG.siteName} is a software engineering team focused on building reliable ERP software, web and mobile applications, and cloud/DevOps systems that solve real operational problems.`;
  const mission =
    settings?.about?.mission ||
    "To build maintainable, secure, and fast software grounded in clear engineering decisions—so businesses own systems they can trust and grow on.";
  const vision =
    settings?.about?.vision ||
    "To be a dependable long-term engineering partner for businesses and founders seeking practical custom software without unnecessary complexity.";
  const story = settings?.about?.story;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: siteUrl },
    { name: "About", url: `${siteUrl}/about` },
  ]);

  const aboutPageSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${siteUrl}/about#webpage`,
        url: `${siteUrl}/about`,
        name: `About ${SEO_CONFIG.siteName}`,
        description: aboutSubtitle,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: SEO_CONFIG.siteName,
        url: siteUrl,
        description: settings?.description || SEO_CONFIG.defaultDescription,
        sameAs: Object.values(SEO_CONFIG.socials).filter(Boolean),
        ...(SEO_CONFIG.contactEmail ? { email: SEO_CONFIG.contactEmail } : {}),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(aboutPageSchema) }}
      />
      <PageHero
        badge="About Us"
        title="We are engineers, not just coders."
        subtitle={aboutSubtitle}
        className="pb-10 sm:pb-12"
      >
        {(mission || vision || story) && (
          <div className="space-y-4 sm:space-y-6 mt-8 md:mt-10 max-w-4xl mx-auto text-left">
            {(mission || vision) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {mission && (
                  <div className="p-5 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-surface-1 border border-[var(--color-border)]">
                    <span className="text-xs uppercase tracking-widest text-[var(--color-accent-dark)] font-bold mb-3 block">Our Mission</span>
                    <p className="text-text-secondary text-sm sm:text-base leading-relaxed break-words">{mission}</p>
                  </div>
                )}
                {vision && (
                  <div className="p-5 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-surface-1 border border-[var(--color-border)]">
                    <span className="text-xs uppercase tracking-widest text-[var(--color-accent-dark)] font-bold mb-3 block">Our Vision</span>
                    <p className="text-text-secondary text-sm sm:text-base leading-relaxed break-words">{vision}</p>
                  </div>
                )}
              </div>
            )}
            {story && (
              <div className="p-5 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-surface-1 border border-[var(--color-border)]">
                <span className="text-xs uppercase tracking-widest text-[var(--color-accent-dark)] font-bold mb-3 block">Our Approach</span>
                <p className="text-text-secondary text-sm sm:text-base leading-relaxed break-words">{story}</p>
              </div>
            )}
          </div>
        )}
      </PageHero>

      <WhyChooseUsSection items={settings?.whyChooseUs} />
      <ProcessSection steps={settings?.processSteps} />
    </>
  );
}
