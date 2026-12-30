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
      title: "Owned, Maintainable Code",
      description:
        "Strict TypeScript, clean module boundaries, and full repository ownership with zero black-box lock-in.",
      icon: "Code2",
    },
    {
      title: "Security-First Defaults",
      description:
        "Input validation, parameterized PostgreSQL queries, HttpOnly sessions, CSRF checks, and rate limiting built in.",
      icon: "Shield",
    },
    {
      title: "Performance & SEO Ready",
      description:
        "Server-rendered Next.js architecture, clean URLs, structured JSON-LD, and mobile-first responsive layouts.",
      icon: "Zap",
    },
    {
      title: "Clear Delivery Process",
      description:
        "Scoped milestones, regular staging reviews, versioned migrations, and documented production handovers.",
      icon: "CheckCircle2",
    },
  ],
  processSteps: [
    {
      number: 1,
      title: "Discovery & Scope",
      description: "Map workflows, user roles, technical constraints, and clear deliverables before writing code.",
      icon: "Search",
    },
    {
      number: 2,
      title: "Architecture & Design",
      description: "Design the PostgreSQL schema, API contracts, security model, and responsive UI structure.",
      icon: "Layers",
    },
    {
      number: 3,
      title: "Iterative Engineering",
      description: "Build features in reviewable increments with automated typecheck, lint, test, and build gates.",
      icon: "Code2",
    },
    {
      number: 4,
      title: "Launch & Handover",
      description: "Deploy safely with TLS, backups, rollback steps, SEO verification, and clear documentation.",
      icon: "Rocket",
    },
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
