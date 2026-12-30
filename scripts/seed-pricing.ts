/**
 * scripts/seed-pricing.ts — Idempotent pricing tiers seed script for Nexmool
 *
 * Uses transparent quote-based labels ("Custom Quote") so no unconfirmed
 * monetary figures are published. Update exact prices anytime in /admin/pricing.
 *
 * Usage:
 *   npx tsx scripts/seed-pricing.ts           # dry run (preview only)
 *   npx tsx scripts/seed-pricing.ts --apply   # insert missing pricing tiers
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { eq } from "drizzle-orm";
import { db, getPool } from "../lib/db";
import { pricingTiers } from "../db/schema";

const SEED_PRICING = [
  {
    name: "Starter Website",
    price: "Custom",
    period: "project",
    description:
      "Fast, mobile-first business website or landing platform with clean UI, SEO fundamentals, and direct inquiry forms.",
    features: [
      { text: "Responsive Next.js & Tailwind UI", included: true },
      { text: "On-page metadata, sitemap & robots.txt", included: true },
      { text: "Validated contact / inquiry form", included: true },
      { text: "Mobile performance & accessibility pass", included: true },
      { text: "Full source code handover", included: true },
      { text: "Custom ERP modules & RBAC", included: false },
    ],
    isPopular: false,
    ctaText: "Request a Quote",
    ctaHref: "/contact",
    order: 1,
    isActive: true,
  },
  {
    name: "Growth Web / Mobile App",
    price: "Custom",
    period: "project",
    description:
      "Full-stack web application, customer portal, or cross-platform mobile app backed by PostgreSQL and secure APIs.",
    features: [
      { text: "Everything in Starter Website", included: true },
      { text: "PostgreSQL schema & Drizzle migrations", included: true },
      { text: "Role-based admin dashboard (CMS)", included: true },
      { text: "Validated REST APIs & HttpOnly auth", included: true },
      { text: "Technical SEO & JSON-LD structured data", included: true },
      { text: "Docker deployment & CI checks", included: true },
    ],
    isPopular: true,
    ctaText: "Discuss Your Project",
    ctaHref: "/contact",
    order: 2,
    isActive: true,
  },
  {
    name: "Enterprise ERP & DevOps",
    price: "Custom",
    period: "scope",
    description:
      "Multi-module custom ERP software, workflow automation, third-party integrations, and dedicated cloud/DevOps hardening.",
    features: [
      { text: "Modular ERP architecture & RBAC", included: true },
      { text: "Audit trails & operational reporting", included: true },
      { text: "API & workflow automation pipelines", included: true },
      { text: "Docker Compose, TLS & backup runbook", included: true },
      { text: "Domain migration & redirect mapping", included: true },
      { text: "Ongoing support & iteration plan", included: true },
    ],
    isPopular: false,
    ctaText: "Schedule Discovery",
    ctaHref: "/contact",
    order: 3,
    isActive: true,
  },
];

async function main() {
  const apply = process.argv.includes("--apply");

  if (!apply) {
    console.log("DRY RUN (no database writes). Pricing tiers prepared:");
    for (const t of SEED_PRICING) {
      console.log(`  - [${t.order}] ${t.name} (${t.price} / ${t.period})`);
    }
    console.log("\nRun with: npx tsx scripts/seed-pricing.ts --apply");
    return;
  }

  let inserted = 0;
  for (const tier of SEED_PRICING) {
    const existing = await db
      .select({ id: pricingTiers.id })
      .from(pricingTiers)
      .where(eq(pricingTiers.name, tier.name))
      .limit(1);

    if (existing.length > 0) {
      console.log(`Skipped (already exists): ${tier.name}`);
      continue;
    }

    await db.insert(pricingTiers).values(tier);
    inserted++;
    console.log(`Inserted: ${tier.name}`);
  }

  console.log(`Done. Inserted ${inserted}/${SEED_PRICING.length} pricing tiers.`);
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed pricing failed:",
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
