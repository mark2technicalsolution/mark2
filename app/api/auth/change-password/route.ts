import { z } from "zod";
import { rateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { requireAdminSession } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { users } from "@/db/schema";
import { readJsonWithLimit } from "@/lib/api";
import { clearSessionCookie, encrypt, setSessionCookie } from "@/lib/auth";
import { logEvent } from "@/lib/logger";

const BCRYPT_COST = 12;

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const limit = await rateLimit(`password-change:${auth.session.userId}`, 5, 15 * 60_000, { failClosed: true });
    if (!limit.allowed) return rateLimitExceededResponse(limit);
    const bodyResult = await readJsonWithLimit<{
      currentPassword?: unknown;
      newPassword?: unknown;
    }>(req, 4096);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = z.strictObject({
      currentPassword: z.string().min(1).max(200),
      newPassword: z.string().min(12).max(200).refine(value => Buffer.byteLength(value) <= 72),
    }).safeParse(bodyResult.data);
    if (!parsed.success) return NextResponse.json({ error: "Enter your current password and a new password of at least 12 characters and at most 72 UTF-8 bytes." }, { status: 400 });
    const { currentPassword, newPassword } = parsed.data;

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, auth.session.userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 401 });
    }

    const nextHash = await bcrypt.hash(newPassword, BCRYPT_COST);
    const nextTokenVersion = (user.tokenVersion ?? 0) + 1;

    const [changed] = await db
      .update(users)
      .set({
        passwordHash: nextHash,
        tokenVersion: nextTokenVersion,
        updatedAt: new Date(),
      })
      .where(and(eq(users.id, user.id), eq(users.passwordHash, user.passwordHash)))
      .returning({ id: users.id });
    if (!changed) return NextResponse.json({ error: "Please sign in again" }, { status: 409 });

    logEvent("info", "auth.password.changed", { userId: user.id });

    const newToken = await encrypt({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      tokenVersion: nextTokenVersion,
    });

    const res = NextResponse.json({
      success: true,
      message: "Password updated successfully. Other sessions have been invalidated.",
    });
    clearSessionCookie(res);
    setSessionCookie(res, newToken);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Failed to update password" },
      { status: 500 }
    );
  }
}
