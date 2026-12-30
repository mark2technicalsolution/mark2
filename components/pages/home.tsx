import type { Metadata } from "next";
import {
  getServicesData,
  getProductsData,
  getPortfolioData,
  getClientsData,
  getTestimonialsData,
  getTeamData,
  getPricingData,
  getFAQsData,
  getSettingsData,
} from "@/lib/db-helpers";
import { HeroSection } from "@/components/sections/HeroSection";
import { TrustedBySection } from "@/components/sections/TrustedBySection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ProductsSection } from "@/components/sections/ProductsSection";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { TeamSection } from "@/components/sections/TeamSection";
import { TechStackSection } from "@/components/sections/TechStackSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { safeJsonLd } from "@/lib/json-ld";
import { buildPageMetadata, SEO_CONFIG } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsData();
  const titleText = SEO_CONFIG.defaultTitle;
  const descText =
    settings?.seo?.defaultDescription ||
    settings?.description ||
    SEO_CONFIG.defaultDescription;

  return buildPageMetadata({
    title: titleText,
    description: descText,
    path: "/",
    absoluteTitle: true,
    ogImage: settings?.seo?.ogImageUrl || undefined,
    ogAlt: titleText,
  });
}

export default async function HomePage() {
  const [
    servicesData,
    productsData,
    portfolioData,
    clientsData,
    testimonialsData,
    teamData,
    pricingData,
    faqsData,
    settingsData,
  ] = await Promise.all([
    getServicesData(),
    getProductsData(),
    getPortfolioData(),
    getClientsData(),
    getTestimonialsData(),
    getTeamData(),
    getPricingData(),
    getFAQsData(),
    getSettingsData(),
  ]);

  const siteUrl = SEO_CONFIG.siteUrl;
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: SEO_CONFIG.siteName,
    url: siteUrl,
    publisher: { "@id": `${siteUrl}/#organization` },
  };
  
  const dynamicOrganizationSchema = {
    "@context": "https://schema.org", "@type": "Organization",
    "@id": siteUrl + "/#organization", name: SEO_CONFIG.siteName,
    legalName: SEO_CONFIG.legalName || undefined, url: siteUrl,
    logo: `${siteUrl}/logo/logo.png`,
    description: SEO_CONFIG.defaultDescription,
    sameAs: Object.values(SEO_CONFIG.socials).filter(Boolean),
    ...(SEO_CONFIG.contactEmail ? { email: SEO_CONFIG.contactEmail } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(dynamicOrganizationSchema) }}
      />
      <HeroSection settingsData={settingsData} />
      <TrustedBySection clientsData={clientsData} />
      <ServicesSection servicesData={servicesData} />
      <ProductsSection productsData={productsData} />
      <WhyChooseUsSection items={settingsData?.whyChooseUs} />
      <ProcessSection steps={settingsData?.processSteps} />
      <PortfolioSection portfolioData={portfolioData} />
      <TestimonialsSection testimonialsData={testimonialsData} />
      <TeamSection teamData={teamData} />
      <TechStackSection technologies={settingsData?.technologies} />
      <PricingSection pricingData={pricingData} />
      <FAQSection faqsData={faqsData} />
      <ContactSection settingsData={settingsData} />
    </>
  );
}
