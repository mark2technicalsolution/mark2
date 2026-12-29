import { SEO_CONFIG } from "@/lib/seo/config";
import { cache } from "react";
import { and, asc, desc, eq, inArray, ne, notInArray, or, sql } from "drizzle-orm";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import type {
  Client,
  Job,
  PortfolioItem,
  Product,
  Service,
  TeamMember,
} from "@/lib/types";
import {
  blogPosts,
  clients,
  faqItems,
  jobs,
  legalDocuments,
  portfolioItems,
  pricingTiers,
  products,
  services,
  settings,
  teamMembers,
  testimonials,
} from "@/db/schema";
import { slugify } from "@/lib/utils";

export const getServicesData = cache(async (): Promise<Service[]> => {
  try {
    const data = await db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(asc(services.order), asc(services.createdAt));
    return withLegacyIds<Service>(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getProductsData = cache(async (): Promise<Product[]> => {
  try {
    const data = await db
      .select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.order), desc(products.createdAt));
    return withLegacyIds<Product>(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getPortfolioData = cache(async (): Promise<PortfolioItem[]> => {
  try {
    const data = await db
      .select()
      .from(portfolioItems)
      .where(eq(portfolioItems.isActive, true))
      .orderBy(asc(portfolioItems.order), desc(portfolioItems.createdAt));
    return withLegacyIds<PortfolioItem>(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getTeamData = cache(async (): Promise<TeamMember[]> => {
  try {
    const data = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.isActive, true))
      .orderBy(asc(teamMembers.order), asc(teamMembers.createdAt));
    return withLegacyIds<TeamMember>(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getClientsData = cache(async (): Promise<Client[]> => {
  try {
    const data = await db
      .select()
      .from(clients)
      .where(eq(clients.isActive, true))
      .orderBy(asc(clients.order), asc(clients.createdAt));

    if (data.length > 0) {
      const serialized = withLegacyIds(data);
      return serialized.map((client) => {
        const slug = client.slug || slugify(client.name || "client");
        return {
          ...client,
          id: client.id || slug,
          _id: client._id || client.id || slug,
          slug,
          servicesProvided: client.servicesProvided || [],
          keyAchievements: client.keyAchievements || [],
          technologies: client.technologies || [],
          erpModules: client.erpModules || [],
          seoServices: client.seoServices || [],
          erpTechnologyStack: client.erpTechnologyStack || null,
        };
      });
    }
  } catch {
    throw new Error("Public content is temporarily unavailable");}
  return [];
});

export const getTestimonialsData = cache(async () => {
  try {
    const data = await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.isActive, true))
      .orderBy(asc(testimonials.order), asc(testimonials.createdAt));
    return withLegacyIds(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getFAQsData = cache(async () => {
  try {
    const data = await db
      .select()
      .from(faqItems)
      .where(eq(faqItems.isActive, true))
      .orderBy(asc(faqItems.order), asc(faqItems.createdAt));
    return withLegacyIds(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getPricingData = cache(async () => {
  try {
    const data = await db
      .select()
      .from(pricingTiers)
      .where(eq(pricingTiers.isActive, true))
      .orderBy(asc(pricingTiers.order), asc(pricingTiers.createdAt));
    return withLegacyIds(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getSettingsData = cache(async () => {
  try {
    const [data] = await db.select().from(settings).limit(1);
    if (data) {
      return withLegacyId(data);
    }
  } catch {
    throw new Error("Public content is temporarily unavailable");}

  return {
    siteName: SEO_CONFIG.siteName, tagline: "Software development & ERP solutions",
    description: SEO_CONFIG.defaultDescription, logoUrl: "", faviconUrl: "",
    contactEmail: SEO_CONFIG.contactEmail, contactPhone: "", address: SEO_CONFIG.address, googleMapsUrl: "",
    hero: { badge: "SOFTWARE DEVELOPMENT", headline: "Software for your business.", subheadline: SEO_CONFIG.defaultDescription, ctaPrimaryText: "Discuss a Project", ctaPrimaryHref: "/contact", ctaSecondaryText: "Explore Services", ctaSecondaryHref: "/services" },
    about: { subtitle: "", mission: "", vision: "", story: "" },
    seo: { defaultTitle: SEO_CONFIG.defaultTitle, defaultDescription: SEO_CONFIG.defaultDescription, keywords: [] as string[], ogImageUrl: "" },
    stats: [], whyChooseUs: [], processSteps: [], technologies: [], socialLinks: SEO_CONFIG.socials,
    footer: {copyrightText: "", disclaimer: ""},
  };
});

export const getBlogsData = cache(async () => {
  try {
    const data = await db
      .select({
        id: blogPosts.id,
        title: blogPosts.title,
        slug: blogPosts.slug,
        excerpt: blogPosts.excerpt,
        featuredImage: blogPosts.featuredImage,
        category: blogPosts.category,
        tags: blogPosts.tags,
        author: blogPosts.author,
        status: blogPosts.status,
        metaTitle: blogPosts.metaTitle,
        metaDescription: blogPosts.metaDescription,
        readTime: blogPosts.readTime,
        views: blogPosts.views,
        publishedAt: blogPosts.publishedAt,
        createdAt: blogPosts.createdAt,
        updatedAt: blogPosts.updatedAt,
      })
      .from(blogPosts)
      .where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt));
    return withLegacyIds(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getServiceBySlug = cache(async (slug: string): Promise<Service | null> => {
  try {
    const [data] = await db
      .select()
      .from(services)
      .where(and(eq(services.slug, slug), eq(services.isActive, true)))
      .limit(1);
    return data ? withLegacyId<Service>(data) : null;
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  try {
    const [data] = await db
      .select()
      .from(products)
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);
    return data ? withLegacyId<Product>(data) : null;
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getPortfolioBySlug = cache(async (slug: string): Promise<PortfolioItem | null> => {
  try {
    const [data] = await db
      .select()
      .from(portfolioItems)
      .where(and(eq(portfolioItems.slug, slug), eq(portfolioItems.isActive, true)))
      .limit(1);
    return data ? withLegacyId<PortfolioItem>(data) : null;
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getRelatedPortfolioForService = cache(
  async (serviceSlug: string, limit = 3): Promise<PortfolioItem[]> => {
    try {
      const searchPattern = `%${serviceSlug.replace(/-/g, " ")}%`;
      let items = await db
        .select()
        .from(portfolioItems)
        .where(
          and(
            eq(portfolioItems.isActive, true),
            or(
              sql`${portfolioItems.relatedServiceSlugs} @> ${JSON.stringify([serviceSlug])}::jsonb`,
              sql`${portfolioItems.techStack}::text ILIKE ${searchPattern}`
            )
          )
        )
        .orderBy(
          desc(portfolioItems.isFeatured),
          asc(portfolioItems.order),
          desc(portfolioItems.createdAt)
        )
        .limit(limit);

      if (items.length === 0) {
        items = await db
          .select()
          .from(portfolioItems)
          .where(eq(portfolioItems.isActive, true))
          .orderBy(desc(portfolioItems.isFeatured), asc(portfolioItems.order))
          .limit(limit);
      }

      return withLegacyIds(items);
    } catch {
      throw new Error("Public content is temporarily unavailable");
    }
  }
);

export const getRelatedPortfolioItems = cache(
  async (currentSlug: string, category?: string, limit = 3): Promise<PortfolioItem[]> => {
    try {
      const conditions = [
        ne(portfolioItems.slug, currentSlug),
        eq(portfolioItems.isActive, true),
      ];
      if (category) {
        conditions.push(eq(portfolioItems.category, category));
      }

      let items = await db
        .select()
        .from(portfolioItems)
        .where(and(...conditions))
        .orderBy(
          desc(portfolioItems.isFeatured),
          asc(portfolioItems.order),
          desc(portfolioItems.createdAt)
        )
        .limit(limit);

      if (items.length < limit) {
        const excludeSlugs = [currentSlug, ...items.map((i) => i.slug)];
        const moreItems = await db
          .select()
          .from(portfolioItems)
          .where(
            and(
              notInArray(portfolioItems.slug, excludeSlugs),
              eq(portfolioItems.isActive, true)
            )
          )
          .orderBy(desc(portfolioItems.isFeatured), asc(portfolioItems.order))
          .limit(limit - items.length);

        items = [...items, ...moreItems];
      }

      return withLegacyIds(items);
    } catch {
      throw new Error("Public content is temporarily unavailable");
    }
  }
);

export const getServicesBySlugs = cache(async (slugs: string[]): Promise<Service[]> => {
  if (!slugs || slugs.length === 0) return [];
  try {
    const data = await db
      .select()
      .from(services)
      .where(and(inArray(services.slug, slugs), eq(services.isActive, true)))
      .orderBy(asc(services.order));
    return withLegacyIds(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getTeamMemberBySlug = cache(async (slug: string): Promise<TeamMember | null> => {
  try {
    const [data] = await db
      .select()
      .from(teamMembers)
      .where(and(eq(teamMembers.slug, slug), eq(teamMembers.isActive, true)))
      .limit(1);
    return data ? withLegacyId<TeamMember>(data) : null;
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getBlogBySlug = cache(async (slug: string) => {
  try {
    const [data] = await db
      .select()
      .from(blogPosts)
      .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")))
      .limit(1);
    return data ? withLegacyId(data) : null;
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getClientBySlug = cache(async (slug: string): Promise<Client | null> => {
  try {
    let [client] = await db
      .select()
      .from(clients)
      .where(and(eq(clients.slug, slug), eq(clients.isActive, true)))
      .limit(1);

    if (!client) {
      const all = await db
        .select()
        .from(clients)
        .where(eq(clients.isActive, true));
      client = all.find((c) => (c.slug || slugify(c.name || "client")) === slug)!;
    }

    if (client) {
      const serialized = withLegacyId(client);
      const computedSlug = serialized.slug || slugify(serialized.name || "client");
      return {
        ...serialized,
        id: serialized.id || computedSlug,
        _id: serialized._id || serialized.id || computedSlug,
        slug: computedSlug,
        servicesProvided: serialized.servicesProvided || [],
        keyAchievements: serialized.keyAchievements || [],
        technologies: serialized.technologies || [],
        erpModules: serialized.erpModules || [],
        seoServices: serialized.seoServices || [],
        erpTechnologyStack: serialized.erpTechnologyStack || null,
      };
    }
  } catch {
    throw new Error("Public content is temporarily unavailable");}

  return null;
});

export const defaultPrivacyDocument = { type: "privacy" as const, title: "Privacy Policy", subtitle: "", badge: "Legal", lastUpdated: "", contactEmail: SEO_CONFIG.contactEmail, sections: [] as Array<{title:string;content:string;order:number}> };
export const defaultTermsDocument = { ...defaultPrivacyDocument, type: "terms" as const, title: "Terms & Conditions" };
export const getLegalDocument = cache(async (type: "privacy" | "terms") => {
 const [doc] = await db.select().from(legalDocuments).where(eq(legalDocuments.type, type)).limit(1);
 if (!doc) throw new Error("Approved legal content has not been configured");
 return withLegacyId(doc);
});

export const getJobsData = cache(async (): Promise<Job[]> => {
  try {
    const data = await db
      .select()
      .from(jobs)
      .where(eq(jobs.status, "open"))
      .orderBy(desc(jobs.isFeatured), asc(jobs.order), desc(jobs.createdAt));
    return withLegacyIds<Job>(data);
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});

export const getJobBySlug = cache(async (slug: string): Promise<Job | null> => {
  try {
    const [job] = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.slug, slug), eq(jobs.status, "open")))
      .limit(1);
    return job ? withLegacyId<Job>(job) : null;
  } catch {
    throw new Error("Public content is temporarily unavailable");
  }
});
