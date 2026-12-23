import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, withLegacyId } from "@/lib/db";
import { services } from "@/db/schema";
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
    const rl = await rateLimit(`services-slug:${ip}`, 100, 60 * 1000);
    if (!rl.allowed) return rateLimitExceededResponse(rl);

    const { slug } = await params;
    if (!slug || !isValidSlug(slug)) {
      return NextResponse.json(
        { success: false, error: "Valid service slug is required" },
        { status: 400 }
      );
    }

    const [service] = await db
      .select()
      .from(services)
      .where(and(eq(services.slug, slug), eq(services.isActive, true)))
      .limit(1);

    if (!service) {
      return NextResponse.json(
        { success: false, error: "Service not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        service: withLegacyId(service),
      },
      { headers: PUBLIC_CACHE_HEADERS }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: safeErrorMessage(error, "Failed to fetch service") },
      { status: 500 }
    );
  }
}
