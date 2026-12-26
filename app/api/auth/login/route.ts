import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { rateLimits, users } from "@/db/schema";
import { encrypt, setSessionCookie } from "@/lib/auth";
import {
  extractClientIp,
  safeErrorMessage,
} from "@/lib/validation";
import { checkPostgresRateLimit, rateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";
import { readJsonWithLimit } from "@/lib/api";
import { hashIdentifier, logEvent } from "@/lib/logger";

const loginSchema = z.strictObject({ email: z.email().max(254), password: z.string().min(1).max(200) });

const BCRYPT_COST = 12;

// Pre-computed dummy hash (cost 12) for constant-time comparison when user does not exist.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-that-never-matches-$$", BCRYPT_COST);

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const ipHash = hashIdentifier(ip);

    // 1. Generous IP-level rate limit (20 attempts / 15 min), failClosed: true
    const ipRate = await rateLimit(`login-ip:${ip}`, 20, 15 * 60 * 1000, {
      failClosed: true,
    });
    if (!ipRate.allowed) {
      logEvent("warn", "auth.login.ip_rate_limited", { ipHash });
      return rateLimitExceededResponse(ipRate);
    }

    // 2. Enforce max body size (16 KB) before parsing JSON
    const bodyResult = await readJsonWithLimit<{ email?: unknown; password?: unknown }>(
      req,
      16 * 1024
    );
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = loginSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      logEvent("warn", "auth.login.invalid_format", { ipHash });
      return NextResponse.json(
        { error: "Invalid email or password format" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();
    const emailHash = hashIdentifier(normalizedEmail);

    // 3. Check failure-only lockout keyed by email + ip (prevents DoS lockout of real admin)
    const failKey = `login-fail:${normalizedEmail}:${ip}`;
    const [existingFail] = await db
      .select()
      .from(rateLimits)
      .where(eq(rateLimits.key, failKey))
      .limit(1);

    if (
      existingFail &&
      existingFail.count >= 5 &&
      existingFail.resetAt.getTime() > Date.now()
    ) {
      const retryAfterMs = existingFail.resetAt.getTime() - Date.now();
      logEvent("warn", "auth.login.locked_out", { emailHash, ipHash });
      return rateLimitExceededResponse(
        {
          allowed: false,
          limit: 5,
          remaining: 0,
          resetAt: existingFail.resetAt.getTime(),
          retryAfterMs,
        },
        `Account locked temporarily due to multiple failed attempts. Try again in ${Math.ceil(
          retryAfterMs / 1000
        )} seconds.`
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
      await checkPostgresRateLimit(failKey, 5, 15 * 60 * 1000);
      logEvent("warn", "auth.login.unknown_account", { emailHash, ipHash });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      await checkPostgresRateLimit(failKey, 5, 15 * 60 * 1000);
      logEvent("warn", "auth.login.wrong_password", { emailHash, ipHash });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Clear failure counter on successful login
    await db.delete(rateLimits).where(eq(rateLimits.key, failKey)).catch(() => {});

    // Upgrade bcrypt cost to 12 transparently if stored hash used lower cost
    const storedCost = bcrypt.getRounds(user.passwordHash);
    if (storedCost < BCRYPT_COST) {
      const upgradedHash = await bcrypt.hash(password, BCRYPT_COST);
      await db
        .update(users)
        .set({ passwordHash: upgradedHash, updatedAt: new Date() })
        .where(and(eq(users.id, user.id), eq(users.passwordHash, user.passwordHash)));
    }

    logEvent("info", "auth.login.success", {
      userId: user.id,
      role: user.role,
      ipHash,
    });

    const sessionToken = await encrypt({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      tokenVersion: user.tokenVersion ?? 0,
    });

    const res = NextResponse.json({
      success: true,
      message: "Logged in successfully",
    });
    setSessionCookie(res, sessionToken);

    return res;
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "An error occurred during authentication") },
      { status: 500 }
    );
  }
}
