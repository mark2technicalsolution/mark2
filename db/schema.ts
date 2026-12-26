import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import type {
  ProductModule,
  PortfolioKeyFeature,
  PortfolioImpactMetric,
  PortfolioTechItem,
  TeamMemberOnProject,
  SocialLinks,
} from "@/lib/types";

// 1. Users
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role").$type<"admin" | "editor">().notNull().default("editor"),
  tokenVersion: integer("token_version").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 2. Services
export const services = pgTable("services", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  tagline: text("tagline").default(""),
  heroBadge: text("hero_badge").default("ENGINEERING & DEVELOPMENT"),
  icon: text("icon").notNull().default("Globe"),
  shortDescription: text("short_description").notNull(),
  fullDescription: text("full_description").notNull(),
  targetAudience: jsonb("target_audience").$type<string[]>().notNull().default([]),
  problemsSolved: jsonb("problems_solved")
    .$type<Array<{ problem: string; solution: string }>>()
    .notNull()
    .default([]),
  features: jsonb("features").$type<any[]>().notNull().default([]),
  deliverables: jsonb("deliverables").$type<string[]>().notNull().default([]),
  benefits: jsonb("benefits")
    .$type<Array<{ title: string; description: string; metric?: string; icon?: string }>>()
    .notNull()
    .default([]),
  process: jsonb("process")
    .$type<Array<{ step: number; title: string; description: string; duration?: string }>>()
    .notNull()
    .default([]),
  technologies: jsonb("technologies")
    .$type<Array<{ name: string; category: string; icon?: string }>>()
    .notNull()
    .default([]),
  whyChooseUs: jsonb("why_choose_us")
    .$type<Array<{ title: string; description: string; icon?: string }>>()
    .notNull()
    .default([]),
  faqs: jsonb("faqs")
    .$type<Array<{ question: string; answer: string }>>()
    .notNull()
    .default([]),
  relatedServiceSlugs: jsonb("related_service_slugs").$type<string[]>().notNull().default([]),
  metaTitle: text("meta_title").default(""),
  metaDescription: text("meta_description").default(""),
  keywords: jsonb("keywords").$type<string[]>().notNull().default([]),
  featuredImage: text("featured_image").default(""),
  order: integer("order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 3. Products
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  fullDescription: text("full_description").default(""),
  category: text("category").notNull().default("ERP"),
  heroBadge: text("hero_badge").default("ENTERPRISE PLATFORM"),
  features: jsonb("features").$type<any[]>().notNull().default([]),
  modules: jsonb("modules").$type<ProductModule[]>().notNull().default([]),
  benefits: jsonb("benefits")
    .$type<Array<{ title: string; description: string; metric?: string; icon?: string }>>()
    .notNull()
    .default([]),
  useCases: jsonb("use_cases")
    .$type<
      Array<{
        title: string;
        industry: string;
        problem: string;
        solution: string;
        outcome: string;
      }>
    >()
    .notNull()
    .default([]),
  technologies: jsonb("technologies")
    .$type<Array<{ name: string; category: string; icon?: string }>>()
    .notNull()
    .default([]),
  integrations: jsonb("integrations").$type<string[]>().notNull().default([]),
  targetIndustries: jsonb("target_industries").$type<string[]>().notNull().default([]),
  deploymentOptions: jsonb("deployment_options").$type<string[]>().notNull().default([]),
  securityCompliance: jsonb("security_compliance").$type<string[]>().notNull().default([]),
  specifications: jsonb("specifications")
    .$type<Array<{ label: string; value: string }>>()
    .notNull()
    .default([]),
  faqs: jsonb("faqs")
    .$type<Array<{ question: string; answer: string }>>()
    .notNull()
    .default([]),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  demoUrl: text("demo_url").default(""),
  metaTitle: text("meta_title").default(""),
  metaDescription: text("meta_description").default(""),
  keywords: jsonb("keywords").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 4. Product Categories
export const productCategories = pgTable("product_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").default(""),
  order: integer("order").notNull().default(0),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 5. Portfolio Items
export const portfolioItems = pgTable("portfolio_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  clientName: text("client_name").notNull(),
  clientLogo: text("client_logo").default(""),
  industry: text("industry").notNull(),
  oneLiner: text("one_liner").notNull(),
  shortDescription: text("short_description").default(""),
  fullDescription: text("full_description").default(""),
  overview: text("overview").default(""),
  problem: text("problem").notNull(),
  solution: text("solution").notNull(),
  challenges: jsonb("challenges").$type<string[]>().notNull().default([]),
  solutions: jsonb("solutions").$type<string[]>().notNull().default([]),
  keyFeatures: jsonb("key_features").$type<PortfolioKeyFeature[]>().notNull().default([]),
  results: jsonb("results").$type<string[]>().notNull().default([]),
  impactMetrics: jsonb("impact_metrics").$type<PortfolioImpactMetric[]>().notNull().default([]),
  techStack: jsonb("tech_stack").$type<string[]>().notNull().default([]),
  technologies: jsonb("technologies").$type<PortfolioTechItem[]>().notNull().default([]),
  startDate: text("start_date").notNull(),
  launchDate: text("launch_date").notNull(),
  durationLabel: text("duration_label").notNull(),
  status: text("status").notNull().default("completed"),
  teamMembers: jsonb("team_members").$type<TeamMemberOnProject[]>().notNull().default([]),
  coverImage: text("cover_image").default(""),
  heroImage: text("hero_image").default(""),
  screenshots: jsonb("screenshots").$type<string[]>().notNull().default([]),
  galleryImages: jsonb("gallery_images").$type<string[]>().notNull().default([]),
  liveUrl: text("live_url").default(""),
  githubUrl: text("github_url").default(""),
  relatedServiceSlugs: jsonb("related_service_slugs").$type<string[]>().notNull().default([]),
  testimonial: jsonb("testimonial").$type<{
    quote?: string;
    authorName?: string;
    authorRole?: string;
    company?: string;
  } | null>(),
  metaTitle: text("meta_title").default(""),
  metaDescription: text("meta_description").default(""),
  keywords: jsonb("keywords").$type<string[]>().notNull().default([]),
  isFeatured: boolean("is_featured").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 6. Blog Posts
export const blogPosts = pgTable("blog_posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  featuredImage: text("featured_image").notNull().default(""),
  category: text("category").notNull().default("Engineering"),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  author: jsonb("author")
    .$type<{ name: string; role: string; avatar?: string }>()
    .notNull()
    .default({ name: "MARK2 Team", role: "Technical Architect", avatar: "" }),
  status: text("status").$type<"draft" | "published" | "archived">().notNull().default("published"),
  metaTitle: text("meta_title").default(""),
  metaDescription: text("meta_description").default(""),
  readTime: text("read_time").notNull().default("5 min read"),
  views: integer("views").notNull().default(0),
  publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 7. Team Members
export const teamMembers = pgTable("team_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  role: text("role").notNull(),
  specialization: text("specialization").notNull(),
  photo: text("photo").notNull().default(""),
  bio: text("bio").notNull(),
  techTags: jsonb("tech_tags").$type<string[]>().notNull().default([]),
  socialLinks: jsonb("social_links").$type<SocialLinks>().notNull().default({}),
  yearsExperience: integer("years_experience").notNull(),
  joinedDate: text("joined_date").notNull(),
  certifications: jsonb("certifications").$type<string[]>().notNull().default([]),
  currentlyWorkingOn: text("currently_working_on").default(""),
  quote: text("quote").default(""),
  isActive: boolean("is_active").notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 8. Clients
export const clients = pgTable(
  "clients",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").default(""),
    logoUrl: text("logo_url").notNull().default(""),
    industry: text("industry").notNull().default("Technology"),
    website: text("website").default(""),
    tagline: text("tagline").default(""),
    description: text("description").default(""),
    aboutPartnership: text("about_partnership").default(""),
    servicesProvided: jsonb("services_provided").$type<string[]>().notNull().default([]),
    partnershipYear: text("partnership_year").default(""),
    companySize: text("company_size").default(""),
    location: text("location").default(""),
    testimonialQuote: text("testimonial_quote").default(""),
    testimonialAuthor: text("testimonial_author").default(""),
    testimonialRole: text("testimonial_role").default(""),
    testimonialPhoto: text("testimonial_photo").default(""),
    keyAchievements: jsonb("key_achievements").$type<string[]>().notNull().default([]),
    technologies: jsonb("technologies").$type<string[]>().notNull().default([]),
    erpTechnologyStack: jsonb("erp_technology_stack").$type<{
      frontend?: string[];
      backend?: string[];
      database?: string[];
      architecture?: string[];
    } | null>(),
    erpModules: jsonb("erp_modules").$type<string[]>().notNull().default([]),
    seoServices: jsonb("seo_services").$type<string[]>().notNull().default([]),
    caseStudySlug: text("case_study_slug").default(""),
    isFeatured: boolean("is_featured").notNull().default(true),
    isActive: boolean("is_active").notNull().default(true),
    order: integer("order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("clients_slug_idx").on(table.slug)]
);

// 9. Testimonials
export const testimonials = pgTable("testimonials", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientName: text("client_name").notNull(),
  company: text("company").notNull(),
  role: text("role").notNull().default("Client"),
  photo: text("photo").notNull().default(""),
  review: text("review").notNull(),
  rating: integer("rating").notNull().default(5),
  isFeatured: boolean("is_featured").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 10. FAQ Items
export const faqItems = pgTable("faq_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: text("category").notNull().default("General"),
  order: integer("order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 11. Pricing Tiers
export const pricingTiers = pgTable("pricing_tiers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  price: text("price").notNull(),
  period: text("period").notNull().default("project"),
  description: text("description").notNull(),
  features: jsonb("features")
    .$type<Array<{ text: string; included: boolean }>>()
    .notNull()
    .default([]),
  isPopular: boolean("is_popular").notNull().default(false),
  ctaText: text("cta_text").notNull().default("Get Started"),
  ctaHref: text("cta_href").notNull().default("/contact"),
  order: integer("order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 12. Settings
export const settings = pgTable("settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  siteName: text("site_name").notNull().default("MARK2"),
  tagline: text("tagline").notNull().default("We Build Digital Products That Scale"),
  description: text("description")
    .notNull()
    .default(
      "A product-engineering agency that ships web apps, mobile apps, ERP/SaaS systems, and AI automation for startups and growing businesses."
    ),
  logoUrl: text("logo_url").default(""),
  faviconUrl: text("favicon_url").default(""),
  contactEmail: text("contact_email").notNull().default("hello@mark2.in"),
  contactPhone: text("contact_phone").notNull().default(""),
  address: text("address").notNull().default("Mumbai, India & Global Remote"),
  googleMapsUrl: text("google_maps_url").default(""),
  socialLinks: jsonb("social_links")
    .$type<{
      linkedin?: string;
      github?: string;
      twitter?: string;
      instagram?: string;
      facebook?: string;
    }>()
    .notNull()
    .default({
      linkedin: "https://www.linkedin.com/company/mark2-technologies",
      github: "https://github.com/aadityaexe/mark",
      twitter: "https://x.com/mark2_in",
      instagram: "",
      facebook: "",
    }),
  hero: jsonb("hero")
    .$type<{
      badge: string;
      headline: string;
      subheadline: string;
      ctaPrimaryText: string;
      ctaPrimaryHref: string;
      ctaSecondaryText: string;
      ctaSecondaryHref: string;
    }>()
    .notNull()
    .default({
      badge: "PRODUCT ENGINEERING AGENCY",
      headline: "We build digital products that scale.",
      subheadline:
        "From MVP to enterprise systems — we design, engineer, and ship high-performance web applications, mobile apps, and custom software.",
      ctaPrimaryText: "Start a Project",
      ctaPrimaryHref: "/contact",
      ctaSecondaryText: "Explore Work",
      ctaSecondaryHref: "/portfolio",
    }),
  about: jsonb("about")
    .$type<{
      subtitle: string;
      mission: string;
      vision: string;
      story: string;
    }>()
    .notNull()
    .default({
      subtitle:
        "MARK2 was founded with a single mission: to build scalable, maintainable software that solves real business problems. No shortcuts, no black boxes.",
      mission:
        "To empower businesses by building mission-critical software solutions with uncompromising engineering rigor.",
      vision:
        "To be the premier engineering partner for visionary founders and forward-thinking enterprises worldwide.",
      story:
        "Founded by engineers who spent years architecting high-traffic distributed systems, MARK2 was built on the belief that code quality and business velocity do not have to be trade-offs.",
    }),
  seo: jsonb("seo")
    .$type<{
      defaultTitle: string;
      defaultDescription: string;
      keywords: string[];
      ogImageUrl?: string;
    }>()
    .notNull()
    .default({
      defaultTitle: "MARK2 — We Build Digital Products That Scale",
      defaultDescription:
        "A product-engineering agency that ships web apps, mobile apps, ERP/SaaS systems, and AI automation for startups and growing businesses.",
      keywords: [],
      ogImageUrl: "",
    }),
  stats: jsonb("stats")
    .$type<Array<{ label: string; value: number; suffix: string }>>()
    .notNull()
    .default([]),
  whyChooseUs: jsonb("why_choose_us")
    .$type<Array<{ title: string; description: string; icon: string }>>()
    .notNull()
    .default([]),
  processSteps: jsonb("process_steps")
    .$type<Array<{ number: number; title: string; description: string; icon: string }>>()
    .notNull()
    .default([]),
  technologies: jsonb("technologies")
    .$type<
      Array<{
        name: string;
        icon: string;
        category: "frontend" | "backend" | "database" | "devops" | "mobile" | "language";
      }>
    >()
    .notNull()
    .default([]),
  footer: jsonb("footer")
    .$type<{
      copyrightText: string;
      disclaimer?: string;
      availabilityText?: string;
      showAvailability?: boolean;
      poweredByLabel?: string;
      poweredByName?: string;
      poweredByUrl?: string;
      showPoweredBy?: boolean;
      marqueeItems?: string[];
      quickLinks?: Array<{ label: string; href: string }>;
      navbarCtaText?: string;
      navbarCtaHref?: string;
      navbarLinks?: Array<{ label: string; href: string }>;
      contactBadge?: string;
      contactHeadline?: string;
      contactHeadlineAccent?: string;
      contactSubtitle?: string;
      contactFormTitle?: string;
      contactFormSubtitle?: string;
      contactSubmitText?: string;
      contactProjectTypes?: Array<{ value: string; label: string }>;
      contactBudgetRanges?: Array<{ value: string; label: string }>;
      whatsappEnabled?: boolean;
      whatsappNumber?: string;
      whatsappMessage?: string;
    }>()
    .notNull()
    .default({
      copyrightText: "© 2025 MARK2. All rights reserved.",
      disclaimer: "Engineered with precision for global teams.",
      availabilityText: "Available for new projects",
      showAvailability: true,
      poweredByLabel: "Powered by",
      poweredByName: "Rozanaupdates",
      poweredByUrl: "https://services.rozanaupdates.com",
      showPoweredBy: true,
      marqueeItems: [
        "DIGITAL EXCELLENCE",
        "SCALABLE ARCHITECTURE",
        "PREMIUM DESIGN",
        "AI AUTOMATION",
      ],
    }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 13. Messages
export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").default(""),
    projectType: text("project_type").notNull(),
    budgetRange: text("budget_range").notNull(),
    message: text("message").notNull(),
    status: text("status")
      .$type<"new" | "read" | "in_progress" | "completed" | "spam" | "contacted" | "closed">()
      .notNull()
      .default("new"),
    notes: text("notes").default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("messages_status_created_idx").on(table.status, table.createdAt),
    index("messages_created_idx").on(table.createdAt),
  ]
);

// 14. Media
export const media = pgTable(
  "media",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    filename: text("filename").notNull(),
    originalName: text("original_name").notNull(),
    url: text("url").notNull(),
    publicId: text("public_id").default(""),
    size: integer("size").notNull(),
    mimeType: text("mime_type").notNull(),
    width: integer("width"),
    height: integer("height"),
    altText: text("alt_text").default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("media_created_idx").on(table.createdAt)]
);

// 15. Legal Documents
export const legalDocuments = pgTable("legal_documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: text("type").$type<"privacy" | "terms">().notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  badge: text("badge").notNull().default("Legal"),
  lastUpdated: text("last_updated").notNull().default("September 2026"),
  contactEmail: text("contact_email").notNull().default("hello@mark2.in"),
  sections: jsonb("sections")
    .$type<Array<{ title: string; content: string; order?: number }>>()
    .notNull()
    .default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// 16. Jobs
export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    department: text("department").notNull().default("Engineering"),
    location: text("location").notNull().default("Remote"),
    workMode: text("work_mode")
      .$type<"Remote" | "Hybrid" | "On-site">()
      .notNull()
      .default("Remote"),
    employmentType: text("employment_type")
      .$type<"Full-time" | "Part-time" | "Contract" | "Internship">()
      .notNull()
      .default("Full-time"),
    experienceLevel: text("experience_level")
      .$type<"Entry Level" | "Mid Level" | "Senior" | "Lead / Principal">()
      .notNull()
      .default("Mid Level"),
    salaryRange: text("salary_range").default(""),
    summary: text("summary").notNull(),
    description: text("description").notNull(),
    responsibilities: jsonb("responsibilities").$type<string[]>().notNull().default([]),
    requirements: jsonb("requirements").$type<string[]>().notNull().default([]),
    niceToHave: jsonb("nice_to_have").$type<string[]>().notNull().default([]),
    skills: jsonb("skills").$type<string[]>().notNull().default([]),
    benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
    applicationDeadline: timestamp("application_deadline", { withTimezone: true }),
    applyUrl: text("apply_url").default(""),
    status: text("status").$type<"open" | "closed" | "draft">().notNull().default("open"),
    isFeatured: boolean("is_featured").notNull().default(false),
    order: integer("order").notNull().default(0),
    metaTitle: text("meta_title").default(""),
    metaDescription: text("meta_description").default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("jobs_status_featured_order_idx").on(
      table.status,
      table.isFeatured,
      table.order,
      table.createdAt
    ),
    index("jobs_filters_idx").on(table.department, table.workMode, table.employmentType),
  ]
);

// 17. Job Applications
export const jobApplications = pgTable(
  "job_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    jobTitle: text("job_title").notNull(),
    jobSlug: text("job_slug").notNull(),
    applicantName: text("applicant_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").default(""),
    location: text("location").default(""),
    currentRole: text("current_role").default(""),
    experienceYears: text("experience_years").default(""),
    noticePeriod: text("notice_period").default(""),
    portfolioUrl: text("portfolio_url").default(""),
    linkedinUrl: text("linkedin_url").default(""),
    resumeUrl: text("resume_url").default(""),
    coverLetter: text("cover_letter").notNull(),
    status: text("status")
      .$type<"new" | "reviewing" | "shortlisted" | "interviewing" | "rejected" | "hired">()
      .notNull()
      .default("new"),
    notes: text("notes").default(""),
    rating: integer("rating").default(0),
    interviewDate: timestamp("interview_date", { withTimezone: true }),
    interviewLink: text("interview_link").default(""),
    stageHistory: jsonb("stage_history")
      .$type<Array<{ status: string; changedAt: string }>>()
      .notNull()
      .default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("job_applications_job_id_idx").on(table.jobId),
    index("job_applications_status_created_idx").on(table.status, table.createdAt),
  ]
);

// 18. Rate Limits
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull().default(1),
    resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("rate_limits_reset_at_idx").on(table.resetAt)]
);
