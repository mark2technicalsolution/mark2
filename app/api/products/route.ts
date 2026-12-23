import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq } from "drizzle-orm";
import { db, withLegacyIds } from "@/lib/db";
import { products } from "@/db/schema";
import { checkRateLimit, extractClientIp, safeErrorMessage } from "@/lib/validation";
import { parseBoundedInt } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rateLimit = await checkRateLimit(`products-read:${ip}`, 100, 60 * 1000);
    if (!rateLimit.allowed) {
      const retrySec = Math.ceil((rateLimit.retryAfterMs || 60000) / 1000);
      return NextResponse.json(
        { error: `Rate limit exceeded. Please try again in ${retrySec} seconds.` },
        { status: 429, headers: { "Retry-After": String(retrySec) } }
      );
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const limit = parseBoundedInt(searchParams.get("limit"), 50, 1, 100);

    const conditions = [eq(products.isActive, true)];
    if (category && category !== "all") {
      conditions.push(eq(products.category, category));
    }

    const rows = await db
      .select()
      .from(products)
      .where(and(...conditions))
      .orderBy(asc(products.order), desc(products.createdAt))
      .limit(limit);

    const serialized = withLegacyIds(rows);
    return NextResponse.json(
      {
        success: true,
        count: serialized.length,
        products: serialized,
      },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: safeErrorMessage(error, "Failed to fetch products") },
      { status: 500 }
    );
  }
}
