/**
 * scripts/seed-services.ts — Idempotent Nexmool services seed script
 *
 * SAFETY:
 *   - DRY RUN by default (no writes). Pass `--apply` when PostgreSQL is running
 *     and you are ready to insert/update the records.
 *   - Uses `onConflictDoNothing` on `slug` so existing edited rows are preserved.
 *   - Contains zero invented stats, client claims, addresses, or pricing.
 *
 * Usage:
 *   npx tsx scripts/seed-services.ts           # dry run (preview only)
 *   npx tsx scripts/seed-services.ts --apply   # insert missing services
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { db, getPool } from "../lib/db";
import { services } from "../db/schema";

interface SeedServiceInput {
  title: string;
  slug: string;
  tagline: string;
  heroBadge: string;
  icon: string;
  shortDescription: string;
  fullDescription: string;
  targetAudience: string[];
  problemsSolved: Array<{ problem: string; solution: string }>;
  deliverables: string[];
  process: Array<{ step: number; title: string; description: string }>;
  technologies: Array<{ name: string; category: string }>;
  faqs: Array<{ question: string; answer: string }>;
  relatedServiceSlugs: string[];
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  order: number;
  isActive: boolean;
}

const SEED_SERVICES: SeedServiceInput[] = [
  {
    title: "Custom ERP Software Development",
    slug: "custom-erp-development",
    tagline: "Tailored ERP systems designed around your actual operations.",
    heroBadge: "ENTERPRISE SOFTWARE",
    icon: "Layers",
    shortDescription:
      "Modular ERP platforms built for inventory, billing, HR, procurement, and multi-branch reporting with role-based access control.",
    fullDescription:
      "Nexmool designs and engineers custom ERP software tailored to how your business actually operates. Instead of forcing teams into rigid templates, we build modular workflows with PostgreSQL data integrity, granular role-based permissions, audit trails, and clear operational reporting.",
    targetAudience: [
      "Manufacturing & distribution businesses",
      "Educational institutions & multi-branch operations",
      "Growing SMEs outgrowing spreadsheets and disconnected tools",
    ],
    problemsSolved: [
      {
        problem: "Manual spreadsheets causing duplicate data and stock mismatches.",
        solution: "Centralized relational database with validated workflows and real-time updates.",
      },
      {
        problem: "Rigid off-the-shelf software that does not match internal approvals.",
        solution: "Configurable modules and role-based permissions aligned to your team structure.",
      },
    ],
    deliverables: [
      "Requirements & workflow discovery document",
      "Modular ERP backend & PostgreSQL schema",
      "Role-based admin dashboard & reporting",
      "Deployment, documentation, and handover",
    ],
    process: [
      { step: 1, title: "Discovery", description: "Map core departments, approvals, and reporting needs." },
      { step: 2, title: "Architecture", description: "Design relational schema, RBAC roles, and module boundaries." },
      { step: 3, title: "Build & Review", description: "Ship modules iteratively with regular staging reviews." },
      { step: 4, title: "Launch & Handover", description: "Deploy to production with documentation and team onboarding." },
    ],
    technologies: [
      { name: "Next.js", category: "Frontend" },
      { name: "TypeScript", category: "Language" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Drizzle ORM", category: "Data Layer" },
      { name: "Docker", category: "Deployment" },
    ],
    faqs: [
      {
        question: "Can we roll out ERP modules in phases?",
        answer: "Yes. We typically launch core operational modules first and add secondary workflows iteratively to reduce disruption.",
      },
      {
        question: "Can the ERP integrate with existing tools?",
        answer: "Yes. We build documented REST APIs and import/export pipelines for connecting accounting, messaging, or legacy data.",
      },
    ],
    relatedServiceSlugs: ["website-development", "cloud-devops-services"],
    metaTitle: "Custom ERP Software Development | Nexmool",
    metaDescription:
      "Modular custom ERP software development with role-based access, PostgreSQL integrity, and operational reporting. Built by Nexmool.",
    keywords: ["custom ERP development", "ERP software India", "business management software", "Nexmool"],
    order: 1,
    isActive: true,
  },
  {
    title: "Web Application Development",
    slug: "website-development",
    tagline: "Fast, accessible, and SEO-ready web applications built with Next.js.",
    heroBadge: "WEB ENGINEERING",
    icon: "Globe",
    shortDescription:
      "Custom websites, SaaS portals, and internal web applications built with Next.js App Router, React, TypeScript, and PostgreSQL.",
    fullDescription:
      "We build production web applications designed for speed, maintainability, and search visibility. From marketing sites and CMS-driven platforms to authenticated customer portals, every project uses clean TypeScript architecture, semantic HTML, structured metadata, and security-first API design.",
    targetAudience: [
      "Startups launching SaaS products or customer portals",
      "Businesses replacing slow or outdated websites",
      "Teams needing custom internal dashboards",
    ],
    problemsSolved: [
      {
        problem: "Slow page loads and poor mobile usability hurting conversions.",
        solution: "Server-rendered Next.js architecture, optimized images, and responsive layouts.",
      },
      {
        problem: "Hard-to-maintain codebases with weak security practices.",
        solution: "Strict TypeScript, input validation, rate limiting, and clean component boundaries.",
      },
    ],
    deliverables: [
      "Responsive UI built with Tailwind CSS",
      "Server-rendered pages with metadata & JSON-LD",
      "API routes with validation and security controls",
      "Docker-ready production build",
    ],
    process: [
      { step: 1, title: "Scope", description: "Define user flows, page structure, and content model." },
      { step: 2, title: "Design & Build", description: "Implement responsive UI, APIs, and database integration." },
      { step: 3, title: "QA & SEO", description: "Verify mobile layout, accessibility, metadata, and performance." },
      { step: 4, title: "Deploy", description: "Ship with environment checks, monitoring, and handover." },
    ],
    technologies: [
      { name: "Next.js", category: "Framework" },
      { name: "React", category: "UI" },
      { name: "TypeScript", category: "Language" },
      { name: "Tailwind CSS", category: "Styling" },
      { name: "PostgreSQL", category: "Database" },
    ],
    faqs: [
      {
        question: "Do you build SEO fundamentals into web projects?",
        answer: "Yes. Clean URLs, unique titles and descriptions, canonical URLs, sitemaps, and valid JSON-LD are built in from the start.",
      },
      {
        question: "Can we manage content without editing code?",
        answer: "Yes. We build role-protected admin dashboards backed by PostgreSQL so your team can update pages, blogs, and listings.",
      },
    ],
    relatedServiceSlugs: ["custom-erp-development", "mobile-app-development"],
    metaTitle: "Web Application Development Services | Nexmool",
    metaDescription:
      "Fast, secure, and SEO-ready web applications built with Next.js, React, TypeScript, and PostgreSQL by Nexmool.",
    keywords: ["web application development", "Next.js development", "custom website development", "Nexmool"],
    order: 2,
    isActive: true,
  },
  {
    title: "Mobile App Development",
    slug: "mobile-app-development",
    tagline: "Reliable mobile experiences for Android and iOS.",
    heroBadge: "MOBILE ENGINEERING",
    icon: "Smartphone",
    shortDescription:
      "Cross-platform and API-connected mobile apps built for customer engagement, field operations, and internal workflows.",
    fullDescription:
      "Nexmool builds mobile applications designed for real-world network conditions and everyday usability. We pair intuitive mobile interfaces with secure backend APIs, authentication, push notifications, and reliable state management so your web and mobile platforms stay in sync.",
    targetAudience: [
      "Businesses extending web or ERP workflows to mobile",
      "Field teams needing reliable mobile data capture",
      "Product teams launching customer-facing apps",
    ],
    problemsSolved: [
      {
        problem: "Field staff stuck with desktop-only tools or paper forms.",
        solution: "Mobile-first workflows connected directly to your central database API.",
      },
      {
        problem: "Fragmented Android and iOS feature parity.",
        solution: "Shared architecture and unified API contracts across platforms.",
      },
    ],
    deliverables: [
      "Mobile UX flows and component architecture",
      "Authenticated API integration",
      "Testing across target screen sizes",
      "Release build preparation and documentation",
    ],
    process: [
      { step: 1, title: "Plan", description: "Prioritize core screens, offline needs, and API contracts." },
      { step: 2, title: "Prototype", description: "Validate navigation and core user journeys early." },
      { step: 3, title: "Build & Test", description: "Implement features and test across target devices." },
      { step: 4, title: "Release", description: "Prepare store builds and handover documentation." },
    ],
    technologies: [
      { name: "React Native", category: "Mobile" },
      { name: "TypeScript", category: "Language" },
      { name: "REST APIs", category: "Integration" },
      { name: "PostgreSQL", category: "Database" },
    ],
    faqs: [
      {
        question: "Can a mobile app connect to our existing backend?",
        answer: "Yes. We can integrate with existing REST APIs or build dedicated mobile endpoints with secure token authentication.",
      },
    ],
    relatedServiceSlugs: ["website-development", "custom-erp-development"],
    metaTitle: "Mobile App Development Services | Nexmool",
    metaDescription:
      "Android and iOS mobile app development connected to secure APIs and business workflows. Discuss your project with Nexmool.",
    keywords: ["mobile app development", "React Native development", "Android iOS app", "Nexmool"],
    order: 3,
    isActive: true,
  },
  {
    title: "Cloud & DevOps Services",
    slug: "cloud-devops-services",
    tagline: "Repeatable deployments, backups, and security hardening.",
    heroBadge: "INFRASTRUCTURE & DEVOPS",
    icon: "Cloud",
    shortDescription:
      "Containerized deployments, CI/CD pipelines, PostgreSQL backup practices, TLS configuration, and security hardening.",
    fullDescription:
      "We help engineering teams ship reliably using Docker-based deployments, automated CI checks, environment separation, reverse proxy TLS setup, and practical security hygiene. Every setup prioritizes predictability, clear rollback paths, and zero secret exposure.",
    targetAudience: [
      "Teams moving from manual server edits to automated CI/CD",
      "Organizations deploying Next.js and PostgreSQL in Docker",
      "Growing apps needing security headers, rate limiting, and backup workflows",
    ],
    problemsSolved: [
      {
        problem: "Fragile manual deployments causing downtime or drift.",
        solution: "Repeatable Docker builds and documented CI/CD deployment steps.",
      },
      {
        problem: "Missing backups, TLS redirects, or basic security headers.",
        solution: "Hardened reverse proxy configs, CSP/HSTS headers, and backup/rollback checklists.",
      },
    ],
    deliverables: [
      "Dockerfile & docker-compose configuration",
      "CI checks (typecheck, lint, test, build)",
      "Security headers & environment documentation",
      "Backup and rollback runbook",
    ],
    process: [
      { step: 1, title: "Audit", description: "Review hosting, secrets handling, backups, and deployment flow." },
      { step: 2, title: "Containerize", description: "Standardize builds and runtime configuration." },
      { step: 3, title: "Automate", description: "Configure CI verification and safe deployment steps." },
      { step: 4, title: "Verify", description: "Test health checks, redirects, TLS, and rollback procedure." },
    ],
    technologies: [
      { name: "Docker", category: "Containers" },
      { name: "GitHub Actions", category: "CI/CD" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Linux", category: "OS" },
    ],
    faqs: [
      {
        question: "Do you work with existing servers and Docker Compose setups?",
        answer: "Yes. We can harden and improve existing Docker and SSH-based setups without forcing unnecessary platform rewrites.",
      },
    ],
    relatedServiceSlugs: ["website-development", "custom-erp-development"],
    metaTitle: "Cloud & DevOps Services | Nexmool",
    metaDescription:
      "Docker deployments, CI/CD pipelines, PostgreSQL backup workflows, and security hardening by Nexmool.",
    keywords: ["cloud services", "DevOps services", "Docker deployment", "CI/CD pipelines", "Nexmool"],
    order: 4,
    isActive: true,
  },
];

async function main() {
  const apply = process.argv.includes("--apply");

  if (!apply) {
    console.log("DRY RUN (no database writes). Services prepared:");
    for (const s of SEED_SERVICES) {
      console.log(`  - [${s.order}] ${s.title} (/services/${s.slug})`);
    }
    console.log("\nStart PostgreSQL and re-run with: npx tsx scripts/seed-services.ts --apply");
    return;
  }

  let inserted = 0;
  for (const service of SEED_SERVICES) {
    const res = await db
      .insert(services)
      .values(service)
      .onConflictDoNothing({ target: services.slug })
      .returning({ slug: services.slug });
    if (res.length > 0) {
      inserted++;
      console.log(`Inserted: ${service.slug}`);
    } else {
      console.log(`Skipped (already exists): ${service.slug}`);
    }
  }

  console.log(`Done. Inserted ${inserted}/${SEED_SERVICES.length} services.`);
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed services failed:",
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
