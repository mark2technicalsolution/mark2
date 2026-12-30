/**
 * scripts/seed-portfolio.ts — Idempotent portfolio seed script for verified live sites
 *
 * Seeded strictly from verified live page content fetched on 2026-12-30:
 *   1. Wedding X Hive          — https://www.weddingxhive.com/
 *   2. EduVeera                — https://eduveera.online/
 *   3. Bharat Bhoomi Solutions — https://bharatbhoomi.vercel.app/
 *
 * Zero invented metrics, revenue claims, turnaround times, or fake testimonials.
 *
 * Usage:
 *   npx tsx scripts/seed-portfolio.ts           # dry run (preview only)
 *   npx tsx scripts/seed-portfolio.ts --apply   # insert missing portfolio items
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { db, getPool } from "../lib/db";
import { portfolioItems } from "../db/schema";

const SEED_PORTFOLIO = [
  {
    title: "Wedding X Hive",
    slug: "wedding-x-hive",
    category: "Hospitality & Events",
    clientName: "Wedding X Hive",
    industry: "Wedding Venues & Event Planning",
    oneLiner:
      "Luxury wedding venue discovery, bespoke décor, and celebration planning platform for Patna, Bihar.",
    shortDescription:
      "A calm, editorial web platform showcasing curated wedding venues, event planning services, décor details, and couple stories across Patna, Bihar.",
    fullDescription:
      "Wedding X Hive brings signature wedding venues, celebration planning, and bespoke décor services together in one responsive web experience tailored for couples in Patna, Bihar. The site guides visitors smoothly from venue discovery through planning services and stories into direct inquiries.",
    overview:
      "Digital platform designed to help couples discover curated reception and wedding venues across Patna, explore celebration styles, and coordinate planning details with less overwhelm.",
    problem:
      "Families planning weddings often navigate scattered venue listings, unclear décor options, and fragmented planning information.",
    solution:
      "Built a structured, visual-first web platform presenting signature venues in Patna, organized service categories, couple stories, and a calm guided inquiry flow.",
    challenges: [
      "Presenting rich venue and décor offerings cleanly on mobile screens.",
      "Guiding visitors from inspiration to celebration inquiries without clutter.",
    ],
    solutions: [
      "Organized the experience into clear discovery sections: signature spaces, dream-day categories, services, and couple stories.",
      "Applied responsive typography, clean navigation, and focused local SEO metadata targeting Patna, Bihar.",
    ],
    keyFeatures: [
      {
        title: "Signature Venue Discovery",
        description: "Showcases curated reception and wedding spaces across Patna.",
      },
      {
        title: "Bespoke Décor & Planning Sections",
        description: "Presents event styling, celebration formats, and end-to-end details in one place.",
      },
      {
        title: "Couple Stories & Social Proof",
        description: "Dedicated section highlighting real stories from couples.",
      },
      {
        title: "Local SEO Structure",
        description: "Focused title, description, and structured content for luxury wedding planning in Patna, Bihar.",
      },
    ],
    results: [
      "Live production website at weddingxhive.com.",
      "Unified showcase for venues, décor, and planning services in Patna, Bihar.",
    ],
    impactMetrics: [],
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "SEO"],
    technologies: [
      { name: "Next.js", category: "Framework" },
      { name: "TypeScript", category: "Language" },
      { name: "Tailwind CSS", category: "Styling" },
      { name: "Technical SEO", category: "Search" },
    ],
    startDate: "Production",
    launchDate: "Live",
    durationLabel: "Delivered",
    status: "completed",
    teamMembers: [],
    coverImage: "",
    heroImage: "",
    screenshots: [],
    galleryImages: [],
    liveUrl: "https://www.weddingxhive.com/",
    githubUrl: "",
    relatedServiceSlugs: [
      "website-development",
      "ui-ux-design",
      "search-engine-optimization",
    ],
    testimonial: null,
    metaTitle: "Wedding X Hive — Case Study | Nexmool",
    metaDescription:
      "Case study for Wedding X Hive: luxury wedding venue discovery, bespoke décor, and celebration planning platform for Patna, Bihar.",
    keywords: [
      "Wedding X Hive",
      "wedding venues Patna",
      "event planning website",
      "Nexmool portfolio",
    ],
    isFeatured: true,
    isActive: true,
    order: 1,
  },
  {
    title: "EduVeera",
    slug: "eduveera",
    category: "EdTech Platform",
    clientName: "EduVeera",
    industry: "Education & University Admissions",
    oneLiner:
      "Education discovery and college-matching platform connecting students with partner universities and institutions across India.",
    shortDescription:
      "A student-focused platform built to help learners explore academic fits, compare partner institutions, review services, and start admission inquiries.",
    fullDescription:
      "EduVeera is an education platform focused on helping students find their college match across partner universities and institutions in India. The site organizes featured institutions, service offerings, student reviews, FAQs, and guided inquiry journeys into an accessible web experience.",
    overview:
      "Online education discovery portal combining institutional showcases, service clarity, FAQ guidance, and student inquiry flows.",
    problem:
      "Students comparing universities and programs face fragmented information across institution websites and struggle to get clear guidance.",
    solution:
      "Created a centralized education discovery platform featuring partner institutions, clear service explanations, reviews, FAQs, and direct inquiry CTAs.",
    challenges: [
      "Structuring partner institution highlights and service details for easy scanning.",
      "Building student trust through reviews and clear answers to common admission questions.",
    ],
    solutions: [
      "Designed clear sections for featured universities, partner institutions, services, Google reviews, and FAQs.",
      "Added strong conversion pathways guiding visitors to start their academic journey.",
    ],
    keyFeatures: [
      {
        title: "College Match Discovery",
        description: "Guides students toward finding an academic fit across Indian institutions.",
      },
      {
        title: "Partner Institutions Showcase",
        description: "Highlights partner universities and institutions in a clean structured layout.",
      },
      {
        title: "Reviews & FAQ Sections",
        description: "Surfaces Google reviews and answers common student questions directly.",
      },
      {
        title: "Guided Inquiry Flow",
        description: "Clear calls to action helping prospective students take the next step.",
      },
    ],
    results: [
      "Live production website at eduveera.online.",
      "Structured discovery portal connecting students with partner institutions and services.",
    ],
    impactMetrics: [],
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "SEO"],
    technologies: [
      { name: "Next.js", category: "Framework" },
      { name: "TypeScript", category: "Language" },
      { name: "Tailwind CSS", category: "Styling" },
      { name: "Technical SEO", category: "Search" },
    ],
    startDate: "Production",
    launchDate: "Live",
    durationLabel: "Delivered",
    status: "completed",
    teamMembers: [],
    coverImage: "",
    heroImage: "",
    screenshots: [],
    galleryImages: [],
    liveUrl: "https://eduveera.online/",
    githubUrl: "",
    relatedServiceSlugs: [
      "website-development",
      "custom-erp-development",
      "search-engine-optimization",
    ],
    testimonial: null,
    metaTitle: "EduVeera — Education Platform Case Study | Nexmool",
    metaDescription:
      "Case study for EduVeera: college-matching and education discovery platform connecting students with partner institutions in India.",
    keywords: [
      "EduVeera",
      "education platform India",
      "EdTech web platform",
      "Nexmool portfolio",
    ],
    isFeatured: true,
    isActive: true,
    order: 2,
  },
  {
    title: "Bharat Bhoomi Solutions",
    slug: "bharat-bhoomi-solutions",
    category: "PropTech & Real Estate",
    clientName: "Bharat Bhoomi Solutions",
    industry: "Real Estate & Land Verification",
    oneLiner:
      "Verified property ecosystem for land verification, government property services, and trusted real estate transactions in India.",
    shortDescription:
      "A trust-focused property platform showcasing featured listings, a clear how-it-works workflow, verification services, and customer feedback.",
    fullDescription:
      "Bharat Bhoomi Solutions is a real estate and land verification platform built to bring transparency to property transactions in India. The site presents featured properties, explains the verification process step by step, highlights government and property services, and surfaces customer feedback.",
    overview:
      "Web ecosystem built around verified properties, transparent transaction steps, and land verification service discovery.",
    problem:
      "Property buyers in India often face uncertainty around land records, verification steps, and government service processes.",
    solution:
      "Delivered a structured, trust-oriented web platform highlighting featured properties, a clear how-it-works flow, verification services, and direct inquiry CTAs.",
    challenges: [
      "Communicating complex land verification and government service workflows simply.",
      "Establishing buyer confidence before property inquiries.",
    ],
    solutions: [
      "Added a dedicated step-by-step How It Works section and clear trust highlights.",
      "Paired featured property listings with service breakdowns and customer feedback.",
    ],
    keyFeatures: [
      {
        title: "Featured Properties Showcase",
        description: "Presents curated, verified property listings in an easy-to-browse layout.",
      },
      {
        title: "How It Works Workflow",
        description: "Explains the verification and transaction journey clearly step by step.",
      },
      {
        title: "Land & Government Services",
        description: "Outlines land verification and property-related government service offerings.",
      },
      {
        title: "Trust & Customer Feedback",
        description: "Highlights trust principles and customer testimonials before inquiry.",
      },
    ],
    results: [
      "Live production website at bharatbhoomi.vercel.app.",
      "Unified showcase for verified properties, land verification, and government services.",
    ],
    impactMetrics: [],
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "SEO"],
    technologies: [
      { name: "Next.js", category: "Framework" },
      { name: "TypeScript", category: "Language" },
      { name: "Tailwind CSS", category: "Styling" },
      { name: "Technical SEO", category: "Search" },
    ],
    startDate: "Production",
    launchDate: "Live",
    durationLabel: "Delivered",
    status: "completed",
    teamMembers: [],
    coverImage: "",
    heroImage: "",
    screenshots: [],
    galleryImages: [],
    liveUrl: "https://bharatbhoomi.vercel.app/",
    githubUrl: "",
    relatedServiceSlugs: [
      "website-development",
      "api-backend-engineering",
      "search-engine-optimization",
    ],
    testimonial: null,
    metaTitle: "Bharat Bhoomi Solutions — Case Study | Nexmool",
    metaDescription:
      "Case study for Bharat Bhoomi Solutions: verified property ecosystem for land verification and real estate transactions in India.",
    keywords: [
      "Bharat Bhoomi Solutions",
      "land verification India",
      "real estate web platform",
      "Nexmool portfolio",
    ],
    isFeatured: true,
    isActive: true,
    order: 3,
  },
];

async function main() {
  const apply = process.argv.includes("--apply");

  if (!apply) {
    console.log("DRY RUN (no database writes). Portfolio items prepared:");
    for (const item of SEED_PORTFOLIO) {
      console.log(`  - [${item.order}] ${item.title} (/portfolio/${item.slug}) -> ${item.liveUrl}`);
    }
    console.log("\nRun with: npx tsx scripts/seed-portfolio.ts --apply");
    return;
  }

  let inserted = 0;
  for (const item of SEED_PORTFOLIO) {
    const res = await db
      .insert(portfolioItems)
      .values(item)
      .onConflictDoNothing({ target: portfolioItems.slug })
      .returning({ slug: portfolioItems.slug });
    if (res.length > 0) {
      inserted++;
      console.log(`Inserted: ${item.slug}`);
    } else {
      console.log(`Skipped (already exists): ${item.slug}`);
    }
  }

  console.log(`Done. Inserted ${inserted}/${SEED_PORTFOLIO.length} portfolio items.`);
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed portfolio failed:",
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
