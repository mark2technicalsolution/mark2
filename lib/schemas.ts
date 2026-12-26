import { z } from "zod";

/**
 * Validate that a URL is either a relative path ("/...") or an http(s) URL.
 * Rejects javascript:, data:, vbscript:, file:, etc.
 */
export function isSafeUrl(url: unknown): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.includes("\\") || Array.from(trimmed).some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)) return false;
  if (!trimmed) return true; // empty string is allowed for optional fields
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Sanitize a URL for safe use in href/src at render time.
 * Returns "#" if the URL has a dangerous scheme.
 */
export function safeHref(url: unknown, fallback = "#"): string {
  if (typeof url !== "string" || !url.trim()) return fallback;
  return isSafeUrl(url) ? url.trim() : fallback;
}

const safeUrlString = (maxLength = 1000) =>
  z
    .string()
    .max(maxLength)
    .refine((val) => isSafeUrl(val), {
      message: "URL must be a relative path or use http/https protocol",
    });

const safeOptionalUrlString = (maxLength = 1000) =>
  safeUrlString(maxLength).optional().or(z.literal(""));

export const contactSubmissionSchema = z
  .object({
    name: z.string().trim().min(1, "Please enter a valid name").max(100),
    email: z.string().trim().email("Please enter a valid email address").max(254),
    phone: z.string().trim().max(50).optional().default(""),
    projectType: z.string().trim().min(1).max(100).optional().default("web"),
    budgetRange: z.string().trim().min(1).max(100).optional().default("₹1L - ₹5L"),
    message: z.string().trim().min(1, "Message is required").max(5000),
    honeypot: z.string().max(500).optional().default(""),
    formLoadedAt: z.union([z.number(), z.string()]).optional(),
    turnstileToken: z.string().max(4000).optional(),
  })
  .strict();

export const settingsUpdateSchema = z
  .object({
    siteName: z.string().trim().min(1).max(100).optional(),
    tagline: z.string().trim().max(300).optional(),
    description: z.string().trim().max(1000).optional(),
    logoUrl: safeOptionalUrlString(1000),
    faviconUrl: safeOptionalUrlString(1000),
    contactEmail: z.string().trim().email().max(254).optional().or(z.literal("")),
    contactPhone: z.string().trim().max(50).optional(),
    address: z.string().trim().max(500).optional(),
    googleMapsUrl: safeOptionalUrlString(1000),
    socialLinks: z
      .object({
        linkedin: safeOptionalUrlString(500),
        github: safeOptionalUrlString(500),
        twitter: safeOptionalUrlString(500),
        instagram: safeOptionalUrlString(500),
        facebook: safeOptionalUrlString(500),
      })
      .strict()
      .optional(),
    hero: z
      .object({
        badge: z.string().trim().max(120).optional(),
        headline: z.string().trim().max(300).optional(),
        subheadline: z.string().trim().max(1000).optional(),
        ctaPrimaryText: z.string().trim().max(100).optional(),
        ctaPrimaryHref: safeOptionalUrlString(500),
        ctaSecondaryText: z.string().trim().max(100).optional(),
        ctaSecondaryHref: safeOptionalUrlString(500),
      })
      .strict()
      .optional(),
    about: z
      .object({
        subtitle: z.string().trim().max(1000).optional(),
        mission: z.string().trim().max(1000).optional(),
        vision: z.string().trim().max(1000).optional(),
        story: z.string().trim().max(5000).optional(),
      })
      .strict()
      .optional(),
    seo: z
      .object({
        defaultTitle: z.string().trim().max(200).optional(),
        defaultDescription: z.string().trim().max(500).optional(),
        keywords: z.array(z.string().trim().max(100)).max(50).optional(),
        ogImageUrl: safeOptionalUrlString(1000),
      })
      .strict()
      .optional(),
    stats: z
      .array(
        z
          .object({
            _id: z.string().optional(),
            label: z.string().trim().min(1).max(100),
            value: z.coerce.number().finite(),
            suffix: z.string().trim().max(20).optional().default("+"),
          })
          .strict()
      )
      .max(20)
      .optional(),
    whyChooseUs: z
      .array(
        z
          .object({
            _id: z.string().optional(),
            title: z.string().trim().min(1).max(150),
            description: z.string().trim().min(1).max(1000),
            icon: z.string().trim().min(1).max(100),
          })
          .strict()
      )
      .max(20)
      .optional(),
    processSteps: z
      .array(
        z
          .object({
            _id: z.string().optional(),
            number: z.coerce.number().int().min(1).max(100),
            title: z.string().trim().min(1).max(150),
            description: z.string().trim().min(1).max(1000),
            icon: z.string().trim().min(1).max(100),
          })
          .strict()
      )
      .max(20)
      .optional(),
    technologies: z
      .array(
        z
          .object({
            _id: z.string().optional(),
            name: z.string().trim().min(1).max(100),
            icon: z.string().trim().max(500).optional().default(""),
            category: z.enum([
              "frontend",
              "backend",
              "database",
              "devops",
              "mobile",
              "language",
            ]),
          })
          .strict()
      )
      .max(50)
      .optional(),
    footer: z
      .object({
        copyrightText: z.string().trim().max(300).optional(),
        disclaimer: z.string().trim().max(500).optional(),
        availabilityText: z.string().trim().max(120).optional(),
        showAvailability: z.boolean().optional(),
        poweredByLabel: z.string().trim().max(60).optional(),
        poweredByName: z.string().trim().max(100).optional(),
        poweredByUrl: safeOptionalUrlString(500),
        showPoweredBy: z.boolean().optional(),
        marqueeItems: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
        quickLinks: z
          .array(
            z
              .object({
                label: z.string().trim().min(1).max(60),
                href: safeUrlString(500),
              })
              .strict()
          )
          .max(20)
          .optional(),
        navbarCtaText: z.string().trim().max(60).optional(),
        navbarCtaHref: safeOptionalUrlString(500),
        navbarLinks: z
          .array(
            z
              .object({
                label: z.string().trim().min(1).max(40),
                href: safeUrlString(500),
              })
              .strict()
          )
          .max(15)
          .optional(),
        contactBadge: z.string().trim().max(80).optional(),
        contactHeadline: z.string().trim().max(160).optional(),
        contactHeadlineAccent: z.string().trim().max(80).optional(),
        contactSubtitle: z.string().trim().max(500).optional(),
        contactFormTitle: z.string().trim().max(120).optional(),
        contactFormSubtitle: z.string().trim().max(300).optional(),
        contactSubmitText: z.string().trim().max(80).optional(),
        contactProjectTypes: z
          .array(
            z
              .object({
                value: z.string().trim().min(1).max(60),
                label: z.string().trim().min(1).max(80),
              })
              .strict()
          )
          .max(20)
          .optional(),
        contactBudgetRanges: z
          .array(
            z
              .object({
                value: z.string().trim().min(1).max(60),
                label: z.string().trim().min(1).max(80),
              })
              .strict()
          )
          .max(20)
          .optional(),
        whatsappEnabled: z.boolean().optional(),
        whatsappNumber: z.string().trim().max(30).optional(),
        whatsappMessage: z.string().trim().max(300).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();
