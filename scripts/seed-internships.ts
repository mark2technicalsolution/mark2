/**
 * scripts/seed-internships.ts — Idempotent remote performance-based internship seed script
 *
 * All roles are explicitly Remote, Entry Level, Internship, and Performance-based
 * (no fixed stipend guaranteed). Branded exclusively for Nexmool.
 *
 * Usage:
 *   npx tsx scripts/seed-internships.ts           # dry run (preview only)
 *   npx tsx scripts/seed-internships.ts --apply   # insert missing internships
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { db, getPool } from "../lib/db";
import { jobs } from "../db/schema";

interface SeedInternshipInput {
  title: string;
  slug: string;
  department: string;
  location: string;
  workMode: "Remote" | "Hybrid" | "On-site";
  employmentType: "Full-time" | "Part-time" | "Contract" | "Internship";
  experienceLevel: "Entry Level" | "Mid Level" | "Senior" | "Lead / Principal";
  salaryRange: string;
  summary: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  skills: string[];
  benefits: string[];
  status: "open" | "closed" | "draft";
  isFeatured: boolean;
  order: number;
  metaTitle: string;
  metaDescription: string;
}

const COMPENSATION_NOTE =
  "Compensation: Performance-based only. There is no fixed salary or guaranteed monthly stipend; any payout is decided based on delivery, quality, and project contribution.";

const SEED_INTERNSHIPS: SeedInternshipInput[] = [
  {
    title: "Full-Stack Web Development Intern (Remote)",
    slug: "full-stack-web-development-intern",
    department: "Engineering",
    location: "Remote / Work From Home",
    workMode: "Remote",
    employmentType: "Internship",
    experienceLevel: "Entry Level",
    salaryRange: "Performance-based (No fixed stipend)",
    summary:
      "Remote internship at Nexmool focused on building responsive web applications with Next.js, React, TypeScript, and PostgreSQL. Compensation is performance-based (no fixed stipend).",
    description: [
      "Join Nexmool remotely to work on real web application features across frontend UI, API routes, and relational databases.",
      "",
      "Internship Details:",
      "• Mode: Remote / Work From Home",
      "• Type: Internship (Performance-based)",
      "",
      COMPENSATION_NOTE,
    ].join("\n"),
    responsibilities: [
      "Build responsive UI components with React, Next.js, and Tailwind CSS.",
      "Assist with validated backend API routes and PostgreSQL queries.",
      "Fix UI, mobile layout, and edge-case bugs flagged during reviews.",
      "Follow clean Git workflows and respond constructively to code reviews.",
    ],
    requirements: [
      "Foundational knowledge of HTML, CSS, JavaScript/TypeScript, and React.",
      "Basic understanding of Git/GitHub and REST APIs.",
      "Reliable internet connection and self-driven remote communication.",
    ],
    niceToHave: [
      "Personal or academic Next.js projects on GitHub.",
      "Basic familiarity with SQL or PostgreSQL.",
    ],
    skills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Git"],
    benefits: [
      "Hands-on project experience",
      "Code review & technical guidance",
      "100% Remote / Work From Home",
      "Completion certificate upon finishing the internship",
    ],
    status: "open",
    isFeatured: true,
    order: 1,
    metaTitle: "Full-Stack Web Development Intern (Remote) | Nexmool",
    metaDescription:
      "Apply for the remote, performance-based Full-Stack Web Development Internship at Nexmool working with Next.js, React, TypeScript, and PostgreSQL.",
  },
  {
    title: "Backend & API Development Intern (Remote)",
    slug: "backend-api-development-intern",
    department: "Engineering",
    location: "Remote / Work From Home",
    workMode: "Remote",
    employmentType: "Internship",
    experienceLevel: "Entry Level",
    salaryRange: "Performance-based (No fixed stipend)",
    summary:
      "Remote internship at Nexmool focused on REST APIs, input validation, authentication, and PostgreSQL data modeling. Compensation is performance-based (no fixed stipend).",
    description: [
      "Work remotely with Nexmool engineers to build, validate, and test backend APIs powering web and mobile platforms.",
      "",
      "Internship Details:",
      "• Mode: Remote / Work From Home",
      "• Type: Internship (Performance-based)",
      "",
      COMPENSATION_NOTE,
    ].join("\n"),
    responsibilities: [
      "Develop and test REST API endpoints using Node.js and TypeScript.",
      "Help write request validation schemas and clean error handling.",
      "Support PostgreSQL schema updates and seed/migration scripts.",
      "Document endpoints and test edge cases thoroughly.",
    ],
    requirements: [
      "Basic knowledge of Node.js, JavaScript/TypeScript, and HTTP/REST concepts.",
      "Foundational understanding of SQL and relational database tables.",
      "Willingness to learn security basics (validation, auth, rate limiting).",
    ],
    niceToHave: [
      "Experience using Postman or similar API testing tools.",
      "Familiarity with Drizzle ORM or Prisma.",
    ],
    skills: ["Node.js", "TypeScript", "REST APIs", "PostgreSQL", "SQL", "Git"],
    benefits: [
      "Hands-on backend engineering exposure",
      "Code review & technical guidance",
      "100% Remote / Work From Home",
      "Completion certificate upon finishing the internship",
    ],
    status: "open",
    isFeatured: true,
    order: 2,
    metaTitle: "Backend & API Development Intern (Remote) | Nexmool",
    metaDescription:
      "Apply for the remote, performance-based Backend & API Development Internship at Nexmool working with Node.js, TypeScript, and PostgreSQL.",
  },
  {
    title: "Mobile App Development Intern (Remote)",
    slug: "mobile-app-development-intern",
    department: "Engineering",
    location: "Remote / Work From Home",
    workMode: "Remote",
    employmentType: "Internship",
    experienceLevel: "Entry Level",
    salaryRange: "Performance-based (No fixed stipend)",
    summary:
      "Remote internship at Nexmool focused on cross-platform mobile apps using React Native and REST APIs. Compensation is performance-based (no fixed stipend).",
    description: [
      "Assist the Nexmool team remotely in building clean, responsive mobile screens and integrating backend APIs for Android and iOS.",
      "",
      "Internship Details:",
      "• Mode: Remote / Work From Home",
      "• Type: Internship (Performance-based)",
      "",
      COMPENSATION_NOTE,
    ].join("\n"),
    responsibilities: [
      "Build reusable mobile UI screens using React Native and TypeScript.",
      "Connect mobile screens to authenticated REST API endpoints.",
      "Test layouts across different screen sizes and report issues clearly.",
    ],
    requirements: [
      "Basic understanding of JavaScript/TypeScript and React or React Native.",
      "Familiarity with mobile UI layouts and Git workflows.",
    ],
    niceToHave: [
      "Experience running projects with Expo.",
      "Sample mobile app repository on GitHub.",
    ],
    skills: ["React Native", "Expo", "TypeScript", "REST APIs", "Git"],
    benefits: [
      "Practical mobile development tasks",
      "Code review & technical guidance",
      "100% Remote / Work From Home",
      "Completion certificate upon finishing the internship",
    ],
    status: "open",
    isFeatured: false,
    order: 3,
    metaTitle: "Mobile App Development Intern (Remote) | Nexmool",
    metaDescription:
      "Apply for the remote, performance-based Mobile App Development Internship at Nexmool using React Native and TypeScript.",
  },
  {
    title: "QA & Test Automation Intern (Remote)",
    slug: "qa-test-automation-intern",
    department: "Quality Assurance",
    location: "Remote / Work From Home",
    workMode: "Remote",
    employmentType: "Internship",
    experienceLevel: "Entry Level",
    salaryRange: "Performance-based (No fixed stipend)",
    summary:
      "Remote internship at Nexmool focused on manual QA, regression checks, API testing, and automated testing basics. Compensation is performance-based (no fixed stipend).",
    description: [
      "Work remotely with Nexmool's QA & Automation team to catch bugs early, verify responsive mobile/desktop UI, and strengthen automated checks.",
      "",
      "Internship Details:",
      "• Mode: Remote / Work From Home",
      "• Type: Internship (Performance-based)",
      "",
      COMPENSATION_NOTE,
    ].join("\n"),
    responsibilities: [
      "Write clear test cases and reproducible bug reports with screenshots.",
      "Run regression and responsive mobile checks before releases.",
      "Assist with API endpoint testing and basic automated test scripts.",
    ],
    requirements: [
      "Strong attention to detail and clear written communication.",
      "Basic understanding of web browsers, DevTools, and mobile testing.",
    ],
    niceToHave: [
      "Familiarity with Postman, Playwright, or Vitest.",
      "Basic Git and issue-tracking knowledge.",
    ],
    skills: ["QA Testing", "Regression Testing", "API Testing", "Bug Reporting", "Automation"],
    benefits: [
      "Hands-on QA and automation experience",
      "Direct guidance from QA & Engineering",
      "100% Remote / Work From Home",
      "Completion certificate upon finishing the internship",
    ],
    status: "open",
    isFeatured: false,
    order: 4,
    metaTitle: "QA & Test Automation Intern (Remote) | Nexmool",
    metaDescription:
      "Apply for the remote, performance-based QA & Test Automation Internship at Nexmool.",
  },
  {
    title: "DevOps & Cloud Intern (Remote)",
    slug: "devops-cloud-intern",
    department: "DevOps",
    location: "Remote / Work From Home",
    workMode: "Remote",
    employmentType: "Internship",
    experienceLevel: "Entry Level",
    salaryRange: "Performance-based (No fixed stipend)",
    summary:
      "Remote internship at Nexmool focused on Docker, Linux fundamentals, CI/CD workflows, and deployment checklists. Compensation is performance-based (no fixed stipend).",
    description: [
      "Learn practical deployment hygiene remotely with Nexmool—covering Dockerfiles, CI verification checks, Linux basics, and backup workflows.",
      "",
      "Internship Details:",
      "• Mode: Remote / Work From Home",
      "• Type: Internship (Performance-based)",
      "",
      COMPENSATION_NOTE,
    ].join("\n"),
    responsibilities: [
      "Assist with Docker build testing and documentation updates.",
      "Monitor CI checks (typecheck, lint, test, build) and flag failures.",
      "Support basic Linux server hygiene and deployment checklists.",
    ],
    requirements: [
      "Basic familiarity with Linux CLI, Git, and how web apps are deployed.",
      "Interest in Docker, CI/CD pipelines, and security hygiene.",
    ],
    niceToHave: [
      "Experience running containers with Docker Compose.",
      "Familiarity with GitHub Actions workflows.",
    ],
    skills: ["Docker", "Linux", "GitHub Actions", "CI/CD", "Git"],
    benefits: [
      "Real-world deployment workflow exposure",
      "Direct guidance from DevOps",
      "100% Remote / Work From Home",
      "Completion certificate upon finishing the internship",
    ],
    status: "open",
    isFeatured: false,
    order: 5,
    metaTitle: "DevOps & Cloud Intern (Remote) | Nexmool",
    metaDescription:
      "Apply for the remote, performance-based DevOps & Cloud Internship at Nexmool working with Docker, Linux, and GitHub Actions.",
  },
];

async function main() {
  const apply = process.argv.includes("--apply");

  if (!apply) {
    console.log("DRY RUN (no database writes). Internships prepared:");
    for (const j of SEED_INTERNSHIPS) {
      console.log(`  - [${j.order}] ${j.title} (/careers/${j.slug}) — ${j.salaryRange}`);
    }
    console.log("\nRun with: npx tsx scripts/seed-internships.ts --apply");
    return;
  }

  let inserted = 0;
  for (const internship of SEED_INTERNSHIPS) {
    const res = await db
      .insert(jobs)
      .values(internship)
      .onConflictDoNothing({ target: jobs.slug })
      .returning({ slug: jobs.slug });
    if (res.length > 0) {
      inserted++;
      console.log(`Inserted: ${internship.slug}`);
    } else {
      console.log(`Skipped (already exists): ${internship.slug}`);
    }
  }

  console.log(`Done. Inserted ${inserted}/${SEED_INTERNSHIPS.length} internships.`);
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed internships failed:",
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
