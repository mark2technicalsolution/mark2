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
  } catch (err) {
    console.error("Failed to fetch services data from DB:", err);
    return [];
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
  } catch (err) {
    console.error("Failed to fetch products data from DB:", err);
    return [];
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
  } catch (err) {
    console.error("Failed to fetch portfolio data from DB:", err);
    return [];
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
  } catch (err) {
    console.error("Failed to fetch team data from DB:", err);
    return [];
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
  } catch (err) {
    console.error("Failed to fetch clients data from DB:", err);
  }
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
  } catch (err) {
    console.error("Failed to fetch testimonials data from DB:", err);
    return [];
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
  } catch (err) {
    console.error("Failed to fetch FAQ data from DB:", err);
    return [];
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
  } catch (err) {
    console.error("Failed to fetch pricing data from DB:", err);
    return [];
  }
});

export const getSettingsData = cache(async () => {
  try {
    const [data] = await db.select().from(settings).limit(1);
    if (data) {
      return withLegacyId(data);
    }
  } catch (err) {
    console.error("Failed to fetch settings data from DB:", err);
  }

  return {
    siteName: "MARK2",
    tagline: "We Build Digital Products That Scale",
    description:
      "A product-engineering agency that ships web apps, mobile apps, ERP/SaaS systems, and AI automation for startups and growing businesses.",
    logoUrl: "",
    faviconUrl: "",
    contactEmail: "hello@mark2.in",
    contactPhone: "",
    address: "Mumbai, India & Global Remote",
    googleMapsUrl: "",
    hero: {
      badge: "PRODUCT ENGINEERING AGENCY",
      headline: "We build digital products that scale.",
      subheadline:
        "From MVP to enterprise systems — we design, engineer, and ship high-performance web applications, mobile apps, and custom software.",
      ctaPrimaryText: "Start a Project",
      ctaPrimaryHref: "/contact",
      ctaSecondaryText: "Explore Work",
      ctaSecondaryHref: "/portfolio",
    },
    about: {
      subtitle:
        "MARK2 was founded with a single mission: to build scalable, maintainable software that solves real business problems. No shortcuts, no black boxes.",
      mission:
        "To empower businesses by building mission-critical software solutions with uncompromising engineering rigor.",
      vision:
        "To be the premier engineering partner for visionary founders and forward-thinking enterprises worldwide.",
      story:
        "Founded by engineers who spent years architecting high-traffic distributed systems, MARK2 was built on the belief that code quality and business velocity do not have to be trade-offs.",
    },
    seo: {
      defaultTitle: "MARK2 — We Build Digital Products That Scale",
      defaultDescription:
        "A product-engineering agency that ships web apps, mobile apps, ERP/SaaS systems, and AI automation for startups and growing businesses.",
      keywords: [] as string[],
      ogImageUrl: "",
    },
    stats: [],
    whyChooseUs: [],
    processSteps: [],
    technologies: [],
    socialLinks: {
      linkedin: "https://www.linkedin.com/company/mark2-technologies",
      github: "https://github.com/aadityaexe/mark",
      twitter: "https://x.com/mark2_in",
      instagram: "",
      facebook: "",
    },
    footer: {
      copyrightText: "© 2026 MARK2. All rights reserved.",
      disclaimer: "Engineered with precision for global teams.",
    },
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
  } catch (err) {
    console.error("Failed to fetch blog data from DB:", err);
    return [];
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
  } catch (err) {
    console.error(`Failed to fetch service for slug ${slug} from DB:`, err);
    return null;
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
  } catch (err) {
    console.error(`Failed to fetch product for slug ${slug} from DB:`, err);
    return null;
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
  } catch (err) {
    console.error(`Failed to fetch portfolio for slug ${slug} from DB:`, err);
    return null;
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
    } catch (err) {
      console.error(
        `Failed to fetch related portfolio for service ${serviceSlug}:`,
        err
      );
      return [];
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
    } catch (err) {
      console.error(
        `Failed to fetch related portfolio items for ${currentSlug}:`,
        err
      );
      return [];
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
  } catch (err) {
    console.error("Failed to fetch services by slugs:", err);
    return [];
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
  } catch (err) {
    console.error(`Failed to fetch team member for slug ${slug} from DB:`, err);
    return null;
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
  } catch (err) {
    console.error(`Failed to fetch blog for slug ${slug} from DB:`, err);
    return null;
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
  } catch (err) {
    console.error(`Failed to fetch client for slug ${slug} from DB:`, err);
  }

  return null;
});

export const defaultPrivacyDocument = {
  type: "privacy" as const,
  title: "Privacy Policy",
  subtitle:
    "Last updated: September 2026. How we collect, safeguard, and respect your data.",
  badge: "Legal & Security",
  lastUpdated: "September 2026",
  contactEmail: "hello@mark2.in",
  sections: [
    {
      title: "1. Overview & Commitment",
      content:
        'MARK2 ("MARK2", "we", "us", or "our") provides product-engineering, software architecture, and custom application development services. We respect your personal data and maintain strict technical and operational controls to protect client information, project codebases, and visitor data.',
      order: 1,
    },
    {
      title: "2. Information We Collect",
      content:
        "When you interact with our website or enter an engineering contract, we may collect: Contact Information (name, work email address, phone number, and company name provided via our inquiry forms), Project Specifications (technical scopes, architectural diagrams, and NDA-protected business criteria), and Technical Logs (IP address, browser type, device information, and interaction metrics collected automatically via secure server logs for operational security).",
      order: 2,
    },
    {
      title: "3. How We Use Information",
      content:
        "We use your information solely to evaluate project requirements, prepare proposals, and deliver software engineering services, communicate regarding ongoing architectural sprints and releases, and comply with regulatory obligations and maintain cybersecurity defense against unauthorized access. We never sell, rent, or monetize your personal or commercial data.",
      order: 3,
    },
    {
      title: "4. Intellectual Property & Confidentiality",
      content:
        "All client codebases, architectures, and intellectual property developed under engagement contracts remain the sole property of our clients as specified in individual Master Services Agreements (MSA). Non-disclosure agreements (NDAs) are executed prior to reviewing proprietary source materials.",
      order: 4,
    },
    {
      title: "5. Data Retention & Security",
      content:
        "We implement industry-standard encryption in transit (TLS 1.3) and at rest (AES-256), least-privilege role-based access control (RBAC), and continuous threat monitoring. Client data is retained strictly as long as necessary to fulfill contractual commitments.",
      order: 5,
    },
    {
      title: "6. Contact Our Security & Legal Team",
      content:
        "For questions regarding this Privacy Policy or to request deletion of your information, reach out to our team at hello@mark2.in.",
      order: 6,
    },
  ],
};

export const defaultTermsDocument = {
  type: "terms" as const,
  title: "Terms & Conditions",
  subtitle:
    "Last updated: September 2026. Legal framework governing our client partnerships, contracts, and engineering deliverables.",
  badge: "Legal & Contracts",
  lastUpdated: "September 2026",
  contactEmail: "hello@mark2.in",
  sections: [
    {
      title: "1. Engagement Framework",
      content:
        'By accessing our website or retaining MARK2 ("MARK2", "we", "us") for custom software engineering, cloud architecture, or digital product development, you agree to comply with and be bound by these Terms of Service in conjunction with applicable Statements of Work (SOW) or Master Services Agreements (MSA).',
      order: 1,
    },
    {
      title: "2. Engineering Services & Deliverables",
      content:
        "MARK2 provides specialized software development including web applications, native mobile applications, enterprise ERP/CRM platforms, and AI automation systems. Specific deliverables, milestone schedules, acceptance criteria, and warranties are defined in individual project SOWs signed by both parties.",
      order: 2,
    },
    {
      title: "3. Intellectual Property Assignment",
      content:
        "Upon receipt of full payment for contracted milestones, all custom source code, documentation, UI designs, and database architectures created specifically for the client are assigned exclusively to the client. MARK2 retains ownership of general developer utilities, open-source dependencies, and reusable framework components.",
      order: 3,
    },
    {
      title: "4. Client Responsibilities & Collaboration",
      content:
        "Successful project delivery requires timely access to project stakeholders, third-party API credentials, domain configurations, and prompt milestone review. Delays caused by third-party vendor downtime or pending approvals may adjust estimated release timelines.",
      order: 4,
    },
    {
      title: "5. Confidentiality & Non-Disclosure",
      content:
        "Both parties agree to treat all business data, technical architecture blueprints, pricing schedules, and proprietary source code as strictly confidential. This obligation survives the completion or termination of any active service agreement.",
      order: 5,
    },
    {
      title: "6. Governing Law & Inquiries",
      content:
        "These terms are governed by and construed in accordance with applicable corporate and commercial law. For contractual or legal inquiries, please contact our legal operations team at hello@mark2.in.",
      order: 6,
    },
  ],
};

export const getLegalDocument = cache(async (type: "privacy" | "terms") => {
  const fallback =
    type === "privacy" ? defaultPrivacyDocument : defaultTermsDocument;
  try {
    const [doc] = await db
      .select()
      .from(legalDocuments)
      .where(eq(legalDocuments.type, type))
      .limit(1);

    if (!doc) {
      const [created] = await db
        .insert(legalDocuments)
        .values(fallback)
        .onConflictDoNothing({ target: legalDocuments.type })
        .returning();

      if (created) {
        return withLegacyId(created);
      }

      const [existing] = await db
        .select()
        .from(legalDocuments)
        .where(eq(legalDocuments.type, type))
        .limit(1);

      return existing ? withLegacyId(existing) : fallback;
    }

    return withLegacyId(doc);
  } catch (err) {
    console.error(`Failed to fetch ${type} legal document from DB:`, err);
    return fallback;
  }
});

export const getJobsData = cache(async (): Promise<Job[]> => {
  try {
    const data = await db
      .select()
      .from(jobs)
      .where(eq(jobs.status, "open"))
      .orderBy(desc(jobs.isFeatured), asc(jobs.order), desc(jobs.createdAt));
    return withLegacyIds<Job>(data);
  } catch (err) {
    console.error("Failed to fetch jobs data from DB:", err);
    return [];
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
  } catch (err) {
    console.error(`Failed to fetch job by slug "${slug}":`, err);
    return null;
  }
});
