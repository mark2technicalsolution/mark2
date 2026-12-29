/**
 * scripts/rebrand-db.ts — Idempotent PostgreSQL rebrand script (dry-run by default)
 *
 * Replaces legacy MARK2 / mark2.in strings with Nexmool / nexmool.com across
 * public content tables.
 *
 * SAFETY:
 *   - DRY RUN by default (no writes). Pass `--apply` only AFTER taking a DB backup.
 *   - Writes a JSON rollback snapshot to `scripts/rebrand-rollback-<timestamp>.json`
 *     before applying any update.
 *   - Pass `--rollback <snapshot.json>` to restore previous values.
 *
 * Usage:
 *   npx tsx scripts/rebrand-db.ts                        # dry run
 *   npx tsx scripts/rebrand-db.ts --apply                # apply + save rollback file
 *   npx tsx scripts/rebrand-db.ts --rollback <file.json> # restore snapshot
 */
import { existsSync, readFileSync, writeFileSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { eq } from "drizzle-orm";
import { db, getPool } from "../lib/db";
import { blogPosts, faqItems, legalDocuments, settings } from "../db/schema";

const REPLACEMENTS: Array<[RegExp, string]> = [
  [/https?:\/\/(www\.)?mark2\.in/gi, "https://nexmool.com"],
  [/\bMARK2 Technologies\b/g, "Nexmool"],
  [/\bMARK2 TECHNICAL SOLUTION\b/g, "Nexmool"],
  [/\bMARK2\b/g, "Nexmool"],
  [/\bmark2\.in\b/gi, "nexmool.com"],
];

function transformText(value: string): string {
  let out = value;
  for (const [pattern, replacement] of REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

function transformDeep<T>(input: T): { value: T; changed: boolean } {
  if (typeof input === "string") {
    const next = transformText(input);
    return { value: next as unknown as T, changed: next !== input };
  }
  if (Array.isArray(input)) {
    let changed = false;
    const next = input.map((item) => {
      const res = transformDeep(item);
      if (res.changed) changed = true;
      return res.value;
    });
    return { value: next as unknown as T, changed };
  }
  if (input && typeof input === "object" && !(input instanceof Date)) {
    let changed = false;
    const next: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input)) {
      const res = transformDeep(v);
      if (res.changed) changed = true;
      next[k] = res.value;
    }
    return { value: next as unknown as T, changed };
  }
  return { value: input, changed: false };
}

interface RollbackRow {
  table: "settings" | "legal_documents" | "blog_posts" | "faq_items";
  id: string;
  before: Record<string, unknown>;
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const rollbackIdx = args.indexOf("--rollback");

  if (rollbackIdx !== -1) {
    const snapshotPath = args[rollbackIdx + 1];
    if (!snapshotPath || !existsSync(snapshotPath)) {
      throw new Error("Provide a valid rollback snapshot file path.");
    }
    const rows = JSON.parse(readFileSync(snapshotPath, "utf8")) as RollbackRow[];
    for (const row of rows) {
      if (row.table === "settings") {
        await db.update(settings).set(row.before).where(eq(settings.id, row.id));
      } else if (row.table === "legal_documents") {
        await db.update(legalDocuments).set(row.before).where(eq(legalDocuments.id, row.id));
      } else if (row.table === "blog_posts") {
        await db.update(blogPosts).set(row.before).where(eq(blogPosts.id, row.id));
      } else if (row.table === "faq_items") {
        await db.update(faqItems).set(row.before).where(eq(faqItems.id, row.id));
      }
    }
    console.log(`Rollback complete: restored ${rows.length} rows.`);
    return;
  }

  const rollback: RollbackRow[] = [];
  let totalChanges = 0;

  // 1. settings
  for (const row of await db.select().from(settings)) {
    const res = transformDeep(row);
    if (res.changed) {
      totalChanges++;
      const { id, createdAt: _c, updatedAt: _u, ...before } = row;
      const { id: _id, createdAt: _c2, updatedAt: _u2, ...after } = res.value;
      rollback.push({ table: "settings", id, before });
      if (apply) await db.update(settings).set({ ...after, updatedAt: new Date() }).where(eq(settings.id, id));
      console.log(`[settings] ${apply ? "updated" : "would update"} id=${id}`);
    }
  }

  // 2. legal_documents
  for (const row of await db.select().from(legalDocuments)) {
    const res = transformDeep(row);
    if (res.changed) {
      totalChanges++;
      const { id, createdAt: _c, updatedAt: _u, ...before } = row;
      const { id: _id, createdAt: _c2, updatedAt: _u2, ...after } = res.value;
      rollback.push({ table: "legal_documents", id, before });
      if (apply) await db.update(legalDocuments).set({ ...after, updatedAt: new Date() }).where(eq(legalDocuments.id, id));
      console.log(`[legal_documents] ${apply ? "updated" : "would update"} id=${id} (${row.type})`);
    }
  }

  // 3. blog_posts
  for (const row of await db.select().from(blogPosts)) {
    const res = transformDeep(row);
    if (res.changed) {
      totalChanges++;
      const { id, createdAt: _c, updatedAt: _u, ...before } = row;
      const { id: _id, createdAt: _c2, updatedAt: _u2, ...after } = res.value;
      rollback.push({ table: "blog_posts", id, before });
      if (apply) await db.update(blogPosts).set({ ...after, updatedAt: new Date() }).where(eq(blogPosts.id, id));
      console.log(`[blog_posts] ${apply ? "updated" : "would update"} id=${id} (${row.slug})`);
    }
  }

  // 4. faq_items
  for (const row of await db.select().from(faqItems)) {
    const res = transformDeep(row);
    if (res.changed) {
      totalChanges++;
      const { id, createdAt: _c, updatedAt: _u, ...before } = row;
      const { id: _id, createdAt: _c2, updatedAt: _u2, ...after } = res.value;
      rollback.push({ table: "faq_items", id, before });
      if (apply) await db.update(faqItems).set({ ...after, updatedAt: new Date() }).where(eq(faqItems.id, id));
      console.log(`[faq_items] ${apply ? "updated" : "would update"} id=${id}`);
    }
  }

  if (apply && rollback.length > 0) {
    const outPath = `scripts/rebrand-rollback-${Date.now()}.json`;
    writeFileSync(outPath, JSON.stringify(rollback, null, 2));
    console.log(`Saved rollback snapshot to ${outPath}`);
  }

  console.log(
    apply
      ? `Applied rebrand to ${totalChanges} rows.`
      : `Dry run complete: ${totalChanges} rows would be updated. Re-run with --apply after backup.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await getPool().end();
  });
