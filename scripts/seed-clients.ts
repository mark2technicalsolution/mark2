/**
 * scripts/seed-clients.ts — Idempotent clients seed script for verified live clients
 *
 * Mirrors the 3 verified portfolio case studies:
 *   1. Wedding X Hive          — https://www.weddingxhive.com/
 *   2. EduVeera                — https://eduveera.online/
 *   3. Bharat Bhoomi Solutions — https://bharatbhoomi.vercel.app/
 *
 * Zero invented quotes, metrics, revenue claims, or fake addresses.
 *
 * Usage:
 *   npx tsx scripts/seed-clients.ts           # dry run (preview only)
 *   npx tsx scripts/seed-clients.ts --apply   # insert missing clients
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { eq } from "drizzle-orm";
import { db, getPool } from "../lib/db";
import { clients } from "../db/schema";

const SEED_CLIENTS = [
  {
    name: "Wedding X Hive",
    slug: "wedding-x-hive",
    logoUrl: "",
    industry: "Hospitality & Events",
    website: "https://www.weddingxhive.com/",
    tagline: "Luxury wedding venues, bespoke décor, and celebration planning in Patna, Bihar.",
    description:
      "Wedding X Hive helps couples discover curated wedding venues, bespoke décor, and celebration planning services across Patna, Bihar.",
    aboutPartnership:
      "Partnered with Wedding X Hive to deliver a calm, responsive web platform presenting signature venues, planning services, couple stories, and local SEO foundations.",
    servicesProvided: ["Web Application Development", "UI/UX & Product Design", "Technical SEO"],
    partnershipYear: "",
    companySize: "",
    location: "Patna, Bihar",
    testimonialQuote: "",
    testimonialAuthor: "",
    testimonialRole: "",
    testimonialPhoto: "",
    keyAchievements: [
      "Live production website at weddingxhive.com",
      "Structured venue discovery and planning showcase for Patna, Bihar",
    ],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "SEO"],
    erpTechnologyStack: null,
    erpModules: [],
    seoServices: ["Local SEO metadata", "Clean URL structure", "Mobile-first performance"],
    caseStudySlug: "wedding-x-hive",
    isFeatured: true,
    isActive: true,
    order: 1,
  },
  {
    name: "EduVeera",
    slug: "eduveera",
    logoUrl: "",
    industry: "Education & EdTech",
    website: "https://eduveera.online/",
    tagline: "College-matching and education discovery platform across India.",
    description:
      "EduVeera connects students with partner universities and institutions across India through guided academic discovery.",
    aboutPartnership:
      "Partnered with EduVeera to build an education discovery platform highlighting partner institutions, service clarity, reviews, FAQs, and student inquiry flows.",
    servicesProvided: ["Web Application Development", "Custom ERP Development", "Technical SEO"],
    partnershipYear: "",
    companySize: "",
    location: "India",
    testimonialQuote: "",
    testimonialAuthor: "",
    testimonialRole: "",
    testimonialPhoto: "",
    keyAchievements: [
      "Live production website at eduveera.online",
      "Unified showcase for partner institutions, reviews, and student inquiries",
    ],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "SEO"],
    erpTechnologyStack: null,
    erpModules: [],
    seoServices: ["Technical SEO metadata", "Clean URL structure", "Structured content hierarchy"],
    caseStudySlug: "eduveera",
    isFeatured: true,
    isActive: true,
    order: 2,
  },
  {
    name: "Bharat Bhoomi Solutions",
    slug: "bharat-bhoomi-solutions",
    logoUrl: "",
    industry: "Real Estate & PropTech",
    website: "https://bharatbhoomi.vercel.app/",
    tagline: "Verified property ecosystem for land verification and property services in India.",
    description:
      "Bharat Bhoomi Solutions focuses on trusted land verification, government property services, and transparent real estate transactions in India.",
    aboutPartnership:
      "Partnered with Bharat Bhoomi Solutions to build a trust-first web ecosystem presenting featured properties, step-by-step verification workflows, and service inquiries.",
    servicesProvided: ["Web Application Development", "API & Backend Engineering", "Technical SEO"],
    partnershipYear: "",
    companySize: "",
    location: "India",
    testimonialQuote: "",
    testimonialAuthor: "",
    testimonialRole: "",
    testimonialPhoto: "",
    keyAchievements: [
      "Live production website at bharatbhoomi.vercel.app",
      "Clear showcase for verified properties, land verification, and government services",
    ],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "SEO"],
    erpTechnologyStack: null,
    erpModules: [],
    seoServices: ["Technical SEO metadata", "Mobile-first layout", "Structured service pages"],
    caseStudySlug: "bharat-bhoomi-solutions",
    isFeatured: true,
    isActive: true,
    order: 3,
  },
];

async function main() {
  const apply = process.argv.includes("--apply");

  if (!apply) {
    console.log("DRY RUN (no database writes). Clients prepared:");
    for (const c of SEED_CLIENTS) {
      console.log(`  - [${c.order}] ${c.name} (/clients/${c.slug}) -> ${c.website}`);
    }
    console.log("\nRun with: npx tsx scripts/seed-clients.ts --apply");
    return;
  }

  let inserted = 0;
  for (const client of SEED_CLIENTS) {
    const existing = await db
      .select({ id: clients.id })
      .from(clients)
      .where(eq(clients.slug, client.slug))
      .limit(1);

    if (existing.length > 0) {
      console.log(`Skipped (already exists): ${client.slug}`);
      continue;
    }

    await db.insert(clients).values(client);
    inserted++;
    console.log(`Inserted: ${client.slug}`);
  }

  console.log(`Done. Inserted ${inserted}/${SEED_CLIENTS.length} clients.`);
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed clients failed:",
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
