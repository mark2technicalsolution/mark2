import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db, withLegacyIds } from "@/lib/db";
import { services } from "@/db/schema";
import { checkRateLimit, extractClientIp, safeErrorMessage } from "@/lib/validation";
import { parseBoundedInt } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rateLimit = await checkRateLimit(`services-read:${ip}`, 100, 60 * 1000);
    if (!rateLimit.allowed) {
      const retrySec = Math.ceil((rateLimit.retryAfterMs || 60000) / 1000);
      return NextResponse.json(
        { error: `Rate limit exceeded. Please try again in ${retrySec} seconds.` },
        { status: 429, headers: { "Retry-After": String(retrySec) } }
      );
    }

    const { searchParams } = new URL(req.url);
    const limit = parseBoundedInt(searchParams.get("limit"), 50, 1, 100);

    const rows = await db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(asc(services.order), asc(services.createdAt))
      .limit(limit);

    const serialized = withLegacyIds(rows);
    return NextResponse.json(
      {
        success: true,
        count: serialized.length,
        services: serialized,
      },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: safeErrorMessage(error, "Failed to fetch services") },
      { status: 500 }
    );
  }
}
