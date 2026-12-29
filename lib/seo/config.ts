/** Public identity. Unconfirmed business details must stay empty. */
const siteName = "Nexmool";
export const SEO_CONFIG = {
  siteName,
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME || siteName,
  siteUrl: "https://nexmool.com",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  careersEmail: process.env.NEXT_PUBLIC_CAREERS_EMAIL || "",
  address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || "",
  socials: {
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
    github: process.env.NEXT_PUBLIC_GITHUB_URL || "",
    twitter: process.env.NEXT_PUBLIC_X_URL || "",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    facebook: "",
  },
  defaultTitle: `${siteName} — Software Development & ERP Solutions`,
  titleTemplate: `%s | ${siteName}`,
  defaultDescription:
    `ERP software, web and mobile application development, and cloud and DevOps services. Discuss your software project with ${siteName}.`, 
  defaultOgImage: "/opengraph-image",
  defaultTwitterImage: "/twitter-image",
  locale: "en_IN",
} as const;

// Explicit opt-in prevents production-mode preview builds from being indexed.
export const INDEXING_ENABLED = process.env.NEXT_PUBLIC_SITE_ENV === "production";
