/**
 * scripts/seed-team.ts — Idempotent team members seed script for Nexmool
 *
 * Zero invented experience years, joined dates, certifications, photos, or social links.
 * Photos, social links, bios, and yearsExperience can be added anytime via /admin/team.
 *
 * Usage:
 *   npx tsx scripts/seed-team.ts           # dry run (preview only)
 *   npx tsx scripts/seed-team.ts --apply   # insert missing team members
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { db, getPool } from "../lib/db";
import { teamMembers } from "../db/schema";

const SEED_TEAM = [
  {
    name: "Mohit",
    slug: "mohit",
    role: "CEO & Founder",
    specialization: "Product Strategy & Business Leadership",
    photo: "",
    bio: "Founder and CEO of Nexmool, leading product direction, client partnerships, and long-term vision across ERP software, web and mobile applications, and cloud/DevOps engagements.",
    techTags: ["Product Strategy", "ERP Solutions", "Client Delivery", "Leadership"],
    socialLinks: {},
    yearsExperience: 0,
    joinedDate: "",
    certifications: [],
    currentlyWorkingOn: "",
    quote: "",
    isActive: true,
    order: 1,
  },
  {
    name: "Aditya",
    slug: "aditya",
    role: "Lead Engineer",
    specialization: "Full-Stack Architecture & System Design",
    photo: "",
    bio: "Lead Engineer at Nexmool focused on software architecture, Next.js and TypeScript engineering, relational PostgreSQL modeling, API security, and technical quality across client projects.",
    techTags: ["Next.js", "TypeScript", "PostgreSQL", "System Design", "Node.js"],
    socialLinks: {},
    yearsExperience: 0,
    joinedDate: "",
    certifications: [],
    currentlyWorkingOn: "",
    quote: "",
    isActive: true,
    order: 2,
  },
  {
    name: "Keshav",
    slug: "keshav",
    role: "DevOps Engineer",
    specialization: "Cloud Infrastructure, Docker & CI/CD",
    photo: "",
    bio: "DevOps Engineer at Nexmool responsible for containerized deployments, CI/CD pipelines, Linux server reliability, TLS configuration, backups, and smooth production releases.",
    techTags: ["Docker", "CI/CD", "Linux", "Cloud Infrastructure", "Nginx"],
    socialLinks: {},
    yearsExperience: 0,
    joinedDate: "",
    certifications: [],
    currentlyWorkingOn: "",
    quote: "",
    isActive: true,
    order: 3,
  },
  {
    name: "Vishal Singh Rajput",
    slug: "vishal-singh-rajput",
    role: "Full-Stack Developer",
    specialization: "Web Application & API Development",
    photo: "",
    bio: "Full-Stack Developer at Nexmool building responsive web interfaces, backend APIs, and database-backed features for custom client platforms and internal tools.",
    techTags: ["React", "Next.js", "TypeScript", "Node.js", "PostgreSQL"],
    socialLinks: {},
    yearsExperience: 0,
    joinedDate: "",
    certifications: [],
    currentlyWorkingOn: "",
    quote: "",
    isActive: true,
    order: 4,
  },
  {
    name: "Haqunawaz Khan",
    slug: "haqunawaz-khan",
    role: "QA & Automation Engineer",
    specialization: "Quality Assurance & Test Automation",
    photo: "",
    bio: "QA & Automation Engineer at Nexmool focused on functional testing, regression checks, automated test workflows, and ensuring reliable releases across web and mobile builds.",
    techTags: ["QA Testing", "Test Automation", "Regression Testing", "API Testing", "Bug Tracking"],
    socialLinks: {},
    yearsExperience: 0,
    joinedDate: "",
    certifications: [],
    currentlyWorkingOn: "",
    quote: "",
    isActive: true,
    order: 5,
  },
];

async function main() {
  const apply = process.argv.includes("--apply");

  if (!apply) {
    console.log("DRY RUN (no database writes). Team members prepared:");
    for (const m of SEED_TEAM) {
      console.log(`  - [${m.order}] ${m.name} — ${m.role} (/team/${m.slug})`);
    }
    console.log("\nRun with: npx tsx scripts/seed-team.ts --apply");
    return;
  }

  let inserted = 0;
  for (const member of SEED_TEAM) {
    const res = await db
      .insert(teamMembers)
      .values(member)
      .onConflictDoNothing({ target: teamMembers.slug })
      .returning({ slug: teamMembers.slug });
    if (res.length > 0) {
      inserted++;
      console.log(`Inserted: ${member.slug}`);
    } else {
      console.log(`Skipped (already exists): ${member.slug}`);
    }
  }

  console.log(`Done. Inserted ${inserted}/${SEED_TEAM.length} team members.`);
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed team failed:",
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
