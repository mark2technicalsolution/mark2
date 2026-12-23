/**
 * scripts/create-admin.ts — Idempotent admin bootstrap script
 *
 * Usage:
 *   ADMIN_EMAIL=admin@mark2.in ADMIN_PASSWORD="..." npx tsx scripts/create-admin.ts
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, getPool } from "../lib/db";
import { users } from "../db/schema";

const BCRYPT_COST = 12;

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = (process.env.ADMIN_NAME || "MARK2 Admin").trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Error: Provide a valid ADMIN_EMAIL env var.");
    process.exit(1);
  }
  if (password.length < 12) {
    console.error("Error: ADMIN_PASSWORD must be at least 12 characters.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    const nextTokenVersion = (existing.tokenVersion ?? 0) + 1;
    await db
      .update(users)
      .set({
        passwordHash,
        role: "admin",
        tokenVersion: nextTokenVersion,
        updatedAt: new Date(),
      })
      .where(eq(users.id, existing.id));
    console.log(
      `Updated existing admin user (${email}), tokenVersion=${nextTokenVersion}`
    );
  } else {
    await db.insert(users).values({
      email,
      name,
      passwordHash,
      role: "admin",
      tokenVersion: 0,
    });
    console.log(`Created admin user (${email})`);
  }

  await getPool().end();
  process.exit(0);
}

main().catch(async (err) => {
  console.error("Failed:", err);
  await getPool().end().catch(() => {});
  process.exit(1);
});
