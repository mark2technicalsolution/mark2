import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, withLegacyId } from "@/lib/db";
import { products } from "@/db/schema";
import { extractClientIp, isValidSlug, safeErrorMessage } from "@/lib/validation";
import { rateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";

const PUBLIC_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const ip = extractClientIp(req);
    const rl = await rateLimit(`products-slug:${ip}`, 100, 60 * 1000);
    if (!rl.allowed) return rateLimitExceededResponse(rl);

    const { slug } = await params;
    if (!slug || !isValidSlug(slug)) {
      return NextResponse.json(
        { success: false, error: "Valid product slug is required" },
        { status: 400 }
      );
    }

    const [product] = await db
      .select()
      .from(products)
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        product: withLegacyId(product),
      },
      { headers: PUBLIC_CACHE_HEADERS }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: safeErrorMessage(error, "Failed to fetch product") },
      { status: 500 }
    );
  }
}
