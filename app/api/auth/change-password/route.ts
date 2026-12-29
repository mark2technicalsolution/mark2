import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { requireAdminSession, invalidateUserSessionCache } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { users } from "@/db/schema";
import { readJsonWithLimit } from "@/lib/api";
import { rateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/validation";
import { clearSessionCookie, encrypt, setSessionCookie } from "@/lib/auth";
import { logEvent } from "@/lib/logger";

const BCRYPT_COST = 12;

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  const ip = extractClientIp(req);
  const rl = await rateLimit(`change-password:${auth.session.userId}:${ip}`, 5, 15 * 60 * 1000, {
    failClosed: true,
  });
  if (!rl.allowed) return rateLimitExceededResponse(rl);

  try {
    const bodyResult = await readJsonWithLimit<{
      currentPassword?: unknown;
      newPassword?: unknown;
    }>(req, 4096);
    if (!bodyResult.ok) return bodyResult.response;

    const { currentPassword, newPassword } = bodyResult.data;

    if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
      return NextResponse.json(
        { error: "Current password and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 12 || newPassword.length > 200) {
      return NextResponse.json(
        { error: "New password must be between 12 and 200 characters" },
        { status: 400 }
      );
    }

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

    await db
      .update(users)
      .set({
        passwordHash: nextHash,
        tokenVersion: nextTokenVersion,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    invalidateUserSessionCache(user.id);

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
