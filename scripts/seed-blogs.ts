/**
 * scripts/seed-blogs.ts — Idempotent seed script for 4 in-depth Nexmool blog posts
 *
 *   1. Wedding X Hive          — how-we-built-wedding-x-hive-patna
 *   2. EduVeera                — how-we-built-eduveera-education-platform
 *   3. Bharat Bhoomi Solutions — how-we-built-bharat-bhoomi-solutions
 *   4. Nexmool ERP             — inside-nexmool-erp-complete-guide
 *
 * Usage:
 *   npx tsx scripts/seed-blogs.ts           # dry run + word counts
 *   npx tsx scripts/seed-blogs.ts --apply   # insert or update by slug
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { eq } from "drizzle-orm";
import { db, getPool } from "../lib/db";
import { blogPosts } from "../db/schema";
import { weddingXHivePost } from "./blog-content/wedding-x-hive";
import { eduVeeraPost } from "./blog-content/eduveera";
import { bharatBhoomiPost } from "./blog-content/bharat-bhoomi";
import { nexmoolErpPost } from "./blog-content/nexmool-erp";

const POSTS = [weddingXHivePost, eduVeeraPost, bharatBhoomiPost, nexmoolErpPost];

function countWords(html: string): number {
  const plain = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain ? plain.split(" ").length : 0;
}

async function main() {
  const apply = process.argv.includes("--apply");

  console.log(apply ? "Applying 4 blog posts..." : "DRY RUN (no database writes). Word counts:");
  for (const post of POSTS) {
    const words = countWords(post.content);
    const readMin = Math.max(5, Math.round(words / 200));
    console.log(`  - ${post.slug}: ${words} words (~${readMin} min read)`);
    if (!apply) continue;

    const readTime = `${readMin} min read`;
    const [existing] = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(eq(blogPosts.slug, post.slug))
      .limit(1);

    if (existing) {
      await db
        .update(blogPosts)
        .set({
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          category: post.category,
          tags: post.tags,
          author: post.author,
          status: "published",
          metaTitle: post.metaTitle,
          metaDescription: post.metaDescription,
          readTime,
          updatedAt: new Date(),
        })
        .where(eq(blogPosts.id, existing.id));
      console.log(`    -> updated (${post.slug})`);
    } else {
      await db.insert(blogPosts).values({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        featuredImage: "",
        category: post.category,
        tags: post.tags,
        author: post.author,
        status: "published",
        metaTitle: post.metaTitle,
        metaDescription: post.metaDescription,
        readTime,
        publishedAt: new Date(),
      });
      console.log(`    -> inserted (${post.slug})`);
    }
  }
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed blogs failed:",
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
