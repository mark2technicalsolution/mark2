import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getSession, SessionPayload } from "./auth";
import { db } from "./db";
import { users } from "@/db/schema";

export type AuthResult =
  | { authorized: true; session: SessionPayload; response?: undefined }
  | { authorized: false; response: NextResponse; session?: undefined };

export async function activeSession(session: SessionPayload | null): Promise<SessionPayload | null> {
  if (!session) return null;
  try {
    const [user] = await db
      .select({ role: users.role, tokenVersion: users.tokenVersion })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user || (user.role !== "admin" && user.role !== "editor") ||
        (session.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) return null;
    return { ...session, role: user.role };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AuthResult> {
  const liveSession = await activeSession(await getSession());
  if (!liveSession) {
    return { authorized: false, response: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  }
  return { authorized: true, session: liveSession };
}

/**
 * Enforce role-based access control on admin routes.
 * Editors can manage content; only "admin" can mutate settings, users,
 * delete leads, or delete media.
 */
export async function requireRole(
  ...allowedRoles: Array<"admin" | "editor">
): Promise<AuthResult> {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth;

  if (!allowedRoles.includes(auth.session.role as "admin" | "editor")) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Forbidden. Insufficient permissions for this action." },
        { status: 403 }
      ),
    };
  }

  return auth;
}
