/**
 * scripts/seed-about.ts — Idempotent About page & Nexmool site settings seed
 *
 * Seeds/updates the single `settings` row with factual Nexmool About content,
 * Why Choose Us items, Process steps, and About SEO metadata.
 *
 * Zero invented stats, fake clients, addresses, emails, or social links.
 *
 * Usage:
 *   npx tsx scripts/seed-about.ts           # dry run (preview only)
 *   npx tsx scripts/seed-about.ts --apply   # insert or update settings row
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { eq } from "drizzle-orm";
import { db, getPool } from "../lib/db";
import { settings } from "../db/schema";
import { SEO_CONFIG } from "../lib/seo/config";

const ABOUT_SEED = {
  siteName: SEO_CONFIG.siteName,
  tagline: "Software development & ERP solutions",
  description: SEO_CONFIG.defaultDescription,
  contactEmail: SEO_CONFIG.contactEmail,
  address: SEO_CONFIG.address,
  socialLinks: {
    linkedin: SEO_CONFIG.socials.linkedin,
    github: SEO_CONFIG.socials.github,
    twitter: SEO_CONFIG.socials.twitter,
    instagram: SEO_CONFIG.socials.instagram,
    facebook: SEO_CONFIG.socials.facebook,
  },
  about: {
    subtitle:
      "Nexmool is a software engineering team focused on building reliable ERP software, web and mobile applications, and cloud/DevOps systems that solve real operational problems.",
    mission:
      "To build maintainable, secure, and fast software grounded in clear engineering decisions—so businesses own systems they can trust and grow on.",
    vision:
      "To be a dependable long-term engineering partner for businesses and founders seeking practical custom software without unnecessary complexity.",
    story:
      "Too many businesses get stuck between rigid off-the-shelf templates and fragile custom builds. Nexmool approaches every engagement with clean architecture, versioned database migrations, strong security defaults, and direct communication from discovery through launch.",
  },
  seo: {
    defaultTitle: SEO_CONFIG.defaultTitle,
    defaultDescription: SEO_CONFIG.defaultDescription,
    keywords: [
      SEO_CONFIG.siteName,
      "about Nexmool",
      "custom software development company",
      "ERP software engineering",
      "web application development",
      "mobile app development",
      "cloud and DevOps services",
    ],
    ogImageUrl: "",
  },
  whyChooseUs: [
    {
      title: "Full Source Code Ownership",
      description:
        "Strict TypeScript, clean module boundaries, versioned Drizzle migrations, and documented setup—your team owns 100% of the repo with zero vendor lock-in.",
      icon: "Code2",
    },
    {
      title: "Security-First Architecture",
      description:
        "Zod input validation, parameterized PostgreSQL queries, HttpOnly JWT sessions, CSRF checks, and rate limiting built in from day one.",
      icon: "Shield",
    },
    {
      title: "Fast & SEO-Ready",
      description:
        "Server-rendered Next.js App Router, optimized images, clean canonicals, XML sitemaps, and valid JSON-LD structured data.",
      icon: "Zap",
    },
    {
      title: "Modular, Scalable Systems",
      description:
        "Clean separation between UI, API validation, and relational database layers so new modules ship without rewriting the core.",
      icon: "Layers",
    },
    {
      title: "Practical AI & Automation",
      description:
        "Workflow automation and API connectors engineered with validation rules, fallback handling, and clear error logging.",
      icon: "Cpu",
    },
    {
      title: "Technical SEO Foundations",
      description:
        "One-hop redirects, proper HTTP status codes, mobile-first layouts, and Core Web Vitals awareness baked into every build.",
      icon: "Search",
    },
    {
      title: "Direct Engineering Access",
      description:
        "Work directly with the engineers writing your code—clear technical trade-offs, honest timelines, and fast answers.",
      icon: "Headphones",
    },
    {
      title: "Transparent Scope & Delivery",
      description:
        "Written specifications, reviewable milestones, staging demos, and clean handover documentation with no hidden surprises.",
      icon: "Receipt",
    },
  ],
  processSteps: [
    {
      number: 1,
      title: "Discovery & Workflow Audit",
      description:
        "We map your real business processes, user roles, edge cases, and current pain points before proposing a single tool or framework.",
      icon: "Search",
    },
    {
      number: 2,
      title: "Written Scope & Specification",
      description:
        "You get a clear spec covering features, database entities, API integrations, security rules, and milestone deliverables.",
      icon: "FileText",
    },
    {
      number: 3,
      title: "UI/UX & System Design",
      description:
        "Responsive layouts, design tokens, and the normalized PostgreSQL schema are planned together so frontend and backend stay aligned.",
      icon: "Palette",
    },
    {
      number: 4,
      title: "Iterative Engineering",
      description:
        "Features ship in focused sprints using TypeScript, Next.js, and versioned Drizzle migrations—with working staging previews along the way.",
      icon: "Code2",
    },
    {
      number: 5,
      title: "Testing & Security Checks",
      description:
        "Every build passes typecheck, lint, automated validation tests, responsive mobile review, and API auth/rate-limit verification.",
      icon: "TestTube2",
    },
    {
      number: 6,
      title: "Production Launch & SEO",
      description:
        "Docker deployment, TLS setup, database backups, sitemap/robots validation, and rollback verification ensure a calm launch.",
      icon: "Rocket",
    },
    {
      number: 7,
      title: "Handover & Ongoing Support",
      description:
        "Complete repo handover, environment docs, team walkthroughs, and optional maintenance for future features and upgrades.",
      icon: "Wrench",
    },
  ],
  technologies: [
    // Languages
    { name: "TypeScript", icon: "Code2", category: "language" as const },
    { name: "JavaScript (ES2024)", icon: "Code2", category: "language" as const },
    { name: "SQL", icon: "Database", category: "language" as const },
    { name: "Python", icon: "Code2", category: "language" as const },
    { name: "Java", icon: "Code2", category: "language" as const },

    // Frontend & UI
    { name: "Next.js (App Router)", icon: "Globe", category: "frontend" as const },
    { name: "React 19", icon: "Layers", category: "frontend" as const },
    { name: "Tailwind CSS", icon: "Palette", category: "frontend" as const },
    { name: "Framer Motion", icon: "Zap", category: "frontend" as const },
    { name: "GSAP", icon: "Zap", category: "frontend" as const },
    { name: "Three.js / R3F", icon: "Cpu", category: "frontend" as const },

    // Backend & API
    { name: "Node.js", icon: "Server", category: "backend" as const },
    { name: "REST APIs", icon: "Server", category: "backend" as const },
    { name: "Drizzle ORM", icon: "Database", category: "backend" as const },
    { name: "Zod Validation", icon: "Shield", category: "backend" as const },
    { name: "Spring Boot", icon: "Server", category: "backend" as const },
    { name: "JWT / HttpOnly Auth", icon: "Shield", category: "backend" as const },

    // Database & Cache
    { name: "PostgreSQL", icon: "Database", category: "database" as const },
    { name: "Redis", icon: "Database", category: "database" as const },
    { name: "MySQL", icon: "Database", category: "database" as const },
    { name: "Cloudinary", icon: "Cloud", category: "database" as const },

    // Mobile
    { name: "React Native", icon: "Smartphone", category: "mobile" as const },
    { name: "Expo", icon: "Smartphone", category: "mobile" as const },
    { name: "Android", icon: "Smartphone", category: "mobile" as const },
    { name: "iOS", icon: "Smartphone", category: "mobile" as const },

    // DevOps & Cloud
    { name: "Docker", icon: "Cloud", category: "devops" as const },
    { name: "Docker Compose", icon: "Cloud", category: "devops" as const },
    { name: "GitHub Actions CI/CD", icon: "Zap", category: "devops" as const },
    { name: "Linux", icon: "Server", category: "devops" as const },
    { name: "Nginx / TLS", icon: "Shield", category: "devops" as const },
  ],
  footer: {
    copyrightText: `© ${new Date().getFullYear()} ${SEO_CONFIG.siteName}. All rights reserved.`,
    disclaimer: "",
  },
};

async function main() {
  const apply = process.argv.includes("--apply");

  if (!apply) {
    console.log("DRY RUN (no database writes). About & settings payload ready:");
    console.log(`  - siteName: ${ABOUT_SEED.siteName}`);
    console.log(`  - about.subtitle: ${ABOUT_SEED.about.subtitle.slice(0, 70)}...`);
    console.log(`  - whyChooseUs: ${ABOUT_SEED.whyChooseUs.length} items`);
    console.log(`  - processSteps: ${ABOUT_SEED.processSteps.length} steps`);
    console.log(`  - seo.defaultTitle: ${ABOUT_SEED.seo.defaultTitle}`);
    console.log("\nRun with: npx tsx scripts/seed-about.ts --apply");
    return;
  }

  const [existing] = await db.select().from(settings).limit(1);
  if (existing) {
    await db
      .update(settings)
      .set({
        siteName: ABOUT_SEED.siteName,
        tagline: ABOUT_SEED.tagline,
        description: ABOUT_SEED.description,
        about: ABOUT_SEED.about,
        seo: { ...(existing.seo || {}), ...ABOUT_SEED.seo },
        whyChooseUs: ABOUT_SEED.whyChooseUs,
        processSteps: ABOUT_SEED.processSteps,
        technologies: ABOUT_SEED.technologies,
        footer: { ...(existing.footer || {}), ...ABOUT_SEED.footer },
        updatedAt: new Date(),
      })
      .where(eq(settings.id, existing.id));
    console.log(`Updated existing settings row (id=${existing.id}).`);
  } else {
    const [created] = await db
      .insert(settings)
      .values(ABOUT_SEED)
      .returning({ id: settings.id });
    console.log(`Inserted new settings row (id=${created.id}).`);
  }
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed about failed:",
      err instanceof Error ? err.message : err,
      cause instanceof Error ? `| Cause: ${cause.message}` : ""
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.argv.includes("--apply")) {
      await getPool().end();
    }
  });
