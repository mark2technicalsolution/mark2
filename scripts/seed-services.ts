/**
 * Idempotent seed script for the 8 core MARK2 service pages.
 * Run ONLY after PostgreSQL is running and with explicit approval:
 *   npx tsx scripts/seed-services.ts
 *
 * Uses zero invented clients, reviews, awards, or statistics.
 */
import { db } from "../lib/db";
import { services } from "../db/schema";

import { serviceContent as SERVICE_SEEDS } from "../lib/service-content";

async function run() {
  for (const item of SERVICE_SEEDS) {
    await db
      .insert(services)
      .values({ ...item, isActive: true })
      .onConflictDoNothing({ target: services.slug });
    console.log(`Ensured service: ${item.slug}`);
  }
  console.log("Done seeding 8 services (existing slugs skipped).");
  process.exit(0);
}

run().catch((err) => {
  console.error("Failed to seed services:", err);
  process.exit(1);
});
