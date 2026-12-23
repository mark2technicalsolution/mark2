import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db, withLegacyIds } from "@/lib/db";
import { portfolioItems } from "@/db/schema";
import { checkRateLimit, extractClientIp, safeErrorMessage } from "@/lib/validation";
import { parseBoundedInt } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rateLimit = await checkRateLimit(`portfolio-read:${ip}`, 100, 60 * 1000);
    if (!rateLimit.allowed) {
      const retrySec = Math.ceil((rateLimit.retryAfterMs || 60000) / 1000);
      return NextResponse.json(
        { error: `Rate limit exceeded. Please try again in ${retrySec} seconds.` },
        { status: 429, headers: { "Retry-After": String(retrySec) } }
      );
    }

    const { searchParams } = new URL(req.url);
    const limit = parseBoundedInt(searchParams.get("limit"), 50, 1, 100);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const serviceSlug = searchParams.get("serviceSlug");

    const conditions = [eq(portfolioItems.isActive, true)];

    if (category && category !== "all") {
      conditions.push(eq(portfolioItems.category, category));
    }

    if (featured === "true") {
      conditions.push(eq(portfolioItems.isFeatured, true));
    }

    if (serviceSlug) {
      conditions.push(
        sql`${portfolioItems.relatedServiceSlugs} @> ${JSON.stringify([serviceSlug])}::jsonb`
      );
    }

    const items = await db
      .select()
      .from(portfolioItems)
      .where(and(...conditions))
      .orderBy(
        desc(portfolioItems.isFeatured),
        asc(portfolioItems.order),
        desc(portfolioItems.createdAt)
      )
      .limit(limit);

    const serialized = withLegacyIds(items);
    return NextResponse.json(
      {
        success: true,
        count: serialized.length,
        portfolio: serialized,
      },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: safeErrorMessage(error, "Failed to fetch portfolio items") },
      { status: 500 }
    );
  }
}
