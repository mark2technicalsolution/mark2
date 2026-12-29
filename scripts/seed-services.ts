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
  {
    title: "AI & Workflow Automation",
    slug: "ai-automation-solutions",
    tagline: "Practical automation for repetitive business workflows.",
    heroBadge: "AI & AUTOMATION",
    icon: "Cpu",
    shortDescription:
      "Document processing, LLM-assisted internal tools, API integrations, and automated workflow pipelines built for reliability.",
    fullDescription:
      "Nexmool integrates practical AI and automation into existing business operations. From structured data extraction and internal knowledge search to automated notifications and API-driven task pipelines, every workflow includes validation, human-in-the-loop controls, and clear error handling.",
    targetAudience: [
      "Operations teams handling repetitive manual data entry",
      "Support teams needing faster internal knowledge lookup",
      "Businesses connecting CRM, ERP, and messaging workflows",
    ],
    problemsSolved: [
      {
        problem: "Staff spending hours copying data between forms, emails, and sheets.",
        solution: "Automated API pipelines with validation rules and exception logs.",
      },
      {
        problem: "Unreliable AI prototypes without guardrails or review steps.",
        solution: "Structured outputs, fallback handling, and human approval checkpoints.",
      },
    ],
    deliverables: [
      "Workflow mapping & automation architecture",
      "API connectors and scheduled/event-driven jobs",
      "Structured output validation & logging",
      "Documentation and team handover",
    ],
    process: [
      { step: 1, title: "Identify", description: "Pinpoint high-effort manual tasks with clear inputs and outputs." },
      { step: 2, title: "Prototype", description: "Test accuracy and edge cases on representative data." },
      { step: 3, title: "Integrate", description: "Connect securely to your database, APIs, or admin panel." },
      { step: 4, title: "Monitor", description: "Add retry logic, logging, and clear failure alerts." },
    ],
    technologies: [
      { name: "TypeScript", category: "Language" },
      { name: "Node.js", category: "Runtime" },
      { name: "REST APIs", category: "Integration" },
      { name: "PostgreSQL", category: "Database" },
    ],
    faqs: [
      {
        question: "Do we need a large dataset to start automating workflows?",
        answer: "No. Most high-value automations start with rule-based pipelines, webhooks, and well-scoped document or API tasks.",
      },
    ],
    relatedServiceSlugs: ["api-backend-engineering", "custom-erp-development"],
    metaTitle: "AI & Workflow Automation Services | Nexmool",
    metaDescription:
      "Practical AI integrations, API connectors, and reliable workflow automation built with clear validation and review controls by Nexmool.",
    keywords: ["AI automation", "workflow automation", "business process automation", "Nexmool"],
    order: 5,
    isActive: true,
  },
  {
    title: "UI/UX & Product Design",
    slug: "ui-ux-design",
    tagline: "Clear, accessible interfaces built for real users and real screens.",
    heroBadge: "PRODUCT DESIGN",
    icon: "Paintbrush",
    shortDescription:
      "Information architecture, wireframes, responsive design systems, and accessible web/mobile interface design.",
    fullDescription:
      "Good software feels obvious to use. We design clean, responsive interfaces and component systems that work consistently across mobile phones, tablets, and desktop screens—reducing user friction and keeping engineering handoff straightforward.",
    targetAudience: [
      "Founders turning product ideas into structured flows",
      "Teams redesigning confusing dashboards or legacy portals",
      "Businesses needing consistent UI across web and mobile",
    ],
    problemsSolved: [
      {
        problem: "Cluttered layouts that break on mobile screens.",
        solution: "Mobile-first responsive layouts with clear visual hierarchy.",
      },
      {
        problem: "Inconsistent buttons, forms, and typography across pages.",
        solution: "Reusable design tokens and shared Tailwind component patterns.",
      },
    ],
    deliverables: [
      "User flows & sitemap structure",
      "Responsive screen layouts (mobile to desktop)",
      "Reusable color, type, and component tokens",
      "Accessible contrast and keyboard-focus guidelines",
    ],
    process: [
      { step: 1, title: "Understand", description: "Review user goals, key tasks, and existing friction." },
      { step: 2, title: "Structure", description: "Map navigation, layout hierarchy, and form flows." },
      { step: 3, title: "Design", description: "Create clean component styles and responsive layouts." },
      { step: 4, title: "Handoff", description: "Align directly with frontend code for exact fidelity." },
    ],
    technologies: [
      { name: "Figma", category: "Design" },
      { name: "Tailwind CSS", category: "Design System" },
      { name: "Accessibility (WCAG)", category: "Standards" },
    ],
    faqs: [
      {
        question: "Do you redesign existing apps without rebuilding the backend?",
        answer: "Yes. We can modernize the UI/UX layer and component system while keeping your existing APIs and data model intact.",
      },
    ],
    relatedServiceSlugs: ["website-development", "mobile-app-development"],
    metaTitle: "UI/UX & Product Design Services | Nexmool",
    metaDescription:
      "Responsive, accessible UI/UX design and reusable component systems for web and mobile applications by Nexmool.",
    keywords: ["UI UX design", "product design", "responsive design system", "Nexmool"],
    order: 6,
    isActive: true,
  },
  {
    title: "SaaS & MVP Development",
    slug: "saas-product-development",
    tagline: "Go from idea to production-ready MVP on a maintainable foundation.",
    heroBadge: "PRODUCT ENGINEERING",
    icon: "Monitor",
    shortDescription:
      "End-to-end SaaS platforms with authentication, role-based access, PostgreSQL schemas, and clean multi-tenant architecture.",
    fullDescription:
      "We help founders and businesses ship focused MVPs and full SaaS products without throwaway code. From user auth and role management to billing integration, admin dashboards, and automated CI checks, every piece is engineered to scale cleanly after launch.",
    targetAudience: [
      "Startup founders building a v1 SaaS product",
      "Businesses productizing an internal workflow",
      "Teams replacing no-code prototypes with owned code",
    ],
    problemsSolved: [
      {
        problem: "No-code tools hitting performance or customization walls.",
        solution: "Owned TypeScript, Next.js, and PostgreSQL codebase with full control.",
      },
      {
        problem: "Over-engineered MVPs taking too long to reach users.",
        solution: "Focused milestone delivery prioritizing the core workflow first.",
      },
    ],
    deliverables: [
      "Core SaaS web app with auth & RBAC",
      "Relational PostgreSQL schema & migrations",
      "Admin dashboard for operations",
      "Production deployment & source code ownership",
    ],
    process: [
      { step: 1, title: "Define MVP", description: "Trim scope to the essential workflow users pay for." },
      { step: 2, title: "Architect", description: "Set up auth, database schema, and API contracts." },
      { step: 3, title: "Build", description: "Deliver usable increments with staging demos." },
      { step: 4, title: "Launch", description: "Deploy cleanly with backups, logging, and handover." },
    ],
    technologies: [
      { name: "Next.js", category: "Framework" },
      { name: "TypeScript", category: "Language" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Drizzle ORM", category: "ORM" },
      { name: "Docker", category: "Deployment" },
    ],
    faqs: [
      {
        question: "Do we own the source code after delivery?",
        answer: "Yes. Projects are delivered in your repository with full source code and setup documentation.",
      },
    ],
    relatedServiceSlugs: ["website-development", "cloud-devops-services"],
    metaTitle: "SaaS & MVP Development Services | Nexmool",
    metaDescription:
      "End-to-end SaaS and MVP software development with authentication, RBAC, and PostgreSQL architecture by Nexmool.",
    keywords: ["SaaS development", "MVP development", "custom SaaS platform", "Nexmool"],
    order: 7,
    isActive: true,
  },
  {
    title: "E-Commerce Development",
    slug: "ecommerce-development",
    tagline: "Fast custom storefronts, catalogs, and order management.",
    heroBadge: "COMMERCE SYSTEMS",
    icon: "Layers",
    shortDescription:
      "Custom online stores, B2B ordering portals, inventory tracking, and payment-gateway-ready commerce workflows.",
    fullDescription:
      "We build fast, mobile-first e-commerce storefronts and B2B ordering portals tailored to your catalog, pricing rules, and fulfillment workflow. Clean product pages, structured SEO metadata, inventory validation, and reliable order tracking help customers buy smoothly on any device.",
    targetAudience: [
      "Retail and D2C brands needing fast custom storefronts",
      "Wholesalers & distributors launching B2B order portals",
      "Businesses connecting online orders with ERP inventory",
    ],
    problemsSolved: [
      {
        problem: "Heavy templates causing slow mobile checkout pages.",
        solution: "Lightweight Next.js storefronts with optimized images and responsive UX.",
      },
      {
        problem: "Orders disconnected from stock and fulfillment records.",
        solution: "Unified database linking catalog, orders, and inventory status.",
      },
    ],
    deliverables: [
      "Mobile-first storefront & product catalog",
      "Cart, checkout & order management backend",
      "Product schema & SEO-friendly URLs",
      "Admin panel for catalog and orders",
    ],
    process: [
      { step: 1, title: "Catalog Model", description: "Structure categories, variants, pricing, and tax rules." },
      { step: 2, title: "Storefront", description: "Build fast search, filtering, and mobile product pages." },
      { step: 3, title: "Checkout & Admin", description: "Wire order validation, notifications, and admin management." },
      { step: 4, title: "Launch", description: "Test flows end-to-end and deploy to production." },
    ],
    technologies: [
      { name: "Next.js", category: "Storefront" },
      { name: "TypeScript", category: "Language" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Cloudinary", category: "Media" },
    ],
    faqs: [
      {
        question: "Can you integrate Indian payment gateways?",
        answer: "Yes. We build clean webhook-verified checkout flows ready for standard payment gateway APIs.",
      },
    ],
    relatedServiceSlugs: ["website-development", "custom-erp-development"],
    metaTitle: "E-Commerce Development Services | Nexmool",
    metaDescription:
      "Fast custom e-commerce storefronts and B2B ordering portals with inventory management and SEO structure by Nexmool.",
    keywords: ["ecommerce development", "custom online store", "B2B ordering portal", "Nexmool"],
    order: 8,
    isActive: true,
  },
  {
    title: "API & Backend Engineering",
    slug: "api-backend-engineering",
    tagline: "Secure, validated APIs and reliable PostgreSQL data layers.",
    heroBadge: "BACKEND SYSTEMS",
    icon: "Server",
    shortDescription:
      "REST APIs, authentication systems, rate limiting, role-based access control, and PostgreSQL schema engineering.",
    fullDescription:
      "Every dependable web or mobile product rests on a solid backend. Nexmool engineers validated REST APIs, HttpOnly JWT/session authentication, RBAC permissions, rate limiting, safe file uploads, and normalized PostgreSQL databases built for long-term maintainability.",
    targetAudience: [
      "Teams needing a secure backend for web or mobile apps",
      "Organizations integrating legacy data with modern systems",
      "Products requiring strict validation, auth, and auditability",
    ],
    problemsSolved: [
      {
        problem: "Unvalidated endpoints exposing bugs or security risks.",
        solution: "Strict Zod schemas, parameterized ORM queries, CSRF checks, and rate limiting.",
      },
      {
        problem: "Slow queries and fragile ad-hoc database changes.",
        solution: "Indexed relational schemas with versioned Drizzle migrations.",
      },
    ],
    deliverables: [
      "Validated REST API endpoints",
      "Authentication & role-based access layer",
      "PostgreSQL schema & versioned migrations",
      "Automated validation & security tests",
    ],
    process: [
      { step: 1, title: "Data Modeling", description: "Define entities, relations, constraints, and indexes." },
      { step: 2, title: "API Contracts", description: "Specify request/response schemas and error codes." },
      { step: 3, title: "Hardening", description: "Apply auth guards, rate limits, and input sanitization." },
      { step: 4, title: "Verify", description: "Run typecheck, tests, and integration checks." },
    ],
    technologies: [
      { name: "Node.js", category: "Runtime" },
      { name: "TypeScript", category: "Language" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Drizzle ORM", category: "ORM" },
      { name: "Zod", category: "Validation" },
    ],
    faqs: [
      {
        question: "Can you audit and harden our existing API routes?",
        answer: "Yes. We review authentication, role checks, input validation, rate limits, and file upload handling.",
      },
    ],
    relatedServiceSlugs: ["cloud-devops-services", "custom-erp-development"],
    metaTitle: "API & Backend Engineering Services | Nexmool",
    metaDescription:
      "Secure REST APIs, authentication, RBAC, and PostgreSQL backend engineering by Nexmool.",
    keywords: ["API development", "backend engineering", "PostgreSQL development", "Nexmool"],
    order: 9,
    isActive: true,
  },
  {
    title: "Technical SEO & Performance",
    slug: "search-engine-optimization",
    tagline: "Clean crawlability, structured data, and Core Web Vitals.",
    heroBadge: "SEARCH & PERFORMANCE",
    icon: "Megaphone",
    shortDescription:
      "Technical SEO audits, canonical URLs, XML sitemaps, valid Schema.org JSON-LD, redirect hygiene, and speed optimization.",
    fullDescription:
      "We fix the technical foundations that help search engines crawl, understand, and rank your site cleanly—unique metadata per page, proper canonicals, one-hop redirects, valid JSON-LD structured data, robots rules, and mobile Core Web Vitals improvements.",
    targetAudience: [
      "Businesses migrating domains or rebranding without losing SEO value",
      "Custom web apps struggling with indexing or slow mobile loads",
      "Teams needing clean Schema.org structured data",
    ],
    problemsSolved: [
      {
        problem: "Duplicate pages, redirect chains, or wrong canonical URLs.",
        solution: "One-hop 301/308 redirects, calibrated canonicals, and clean sitemaps.",
      },
      {
        problem: "Heavy JavaScript and blocked hero content hurting mobile LCP.",
        solution: "Server-rendered content, deferred non-critical bundles, and image optimization.",
      },
    ],
    deliverables: [
      "Technical SEO & crawlability audit",
      "Metadata, canonical, sitemap & robots setup",
      "Valid JSON-LD structured data",
      "Redirect mapping and launch checklist",
    ],
    process: [
      { step: 1, title: "Audit", description: "Inspect routing, rendering, metadata, redirects, and vitals." },
      { step: 2, title: "Fix", description: "Resolve indexing blockers, duplicates, and broken schemas." },
      { step: 3, title: "Optimize", description: "Improve mobile LCP, INP, and CLS." },
      { step: 4, title: "Verify", description: "Validate sitemap, robots, redirects, and structured data." },
    ],
    technologies: [
      { name: "Next.js", category: "SSR/ISR" },
      { name: "Schema.org JSON-LD", category: "Structured Data" },
      { name: "Lighthouse", category: "Auditing" },
      { name: "Search Console", category: "Monitoring" },
    ],
    faqs: [
      {
        question: "Do you handle domain rebrands and redirect migrations?",
        answer: "Yes. We map URLs path-to-path with one-hop permanent redirects, update canonicals/sitemaps, and provide a Search Console launch checklist.",
      },
    ],
    relatedServiceSlugs: ["website-development", "cloud-devops-services"],
    metaTitle: "Technical SEO & Performance Services | Nexmool",
    metaDescription:
      "Technical SEO audits, domain migrations, structured JSON-LD, and mobile Core Web Vitals optimization by Nexmool.",
    keywords: ["technical SEO", "domain migration SEO", "Core Web Vitals", "Nexmool"],
    order: 10,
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
