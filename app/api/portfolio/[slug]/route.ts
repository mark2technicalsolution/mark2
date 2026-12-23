import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { portfolioItems, services } from "@/db/schema";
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
    const rl = await rateLimit(`portfolio-slug:${ip}`, 100, 60 * 1000);
    if (!rl.allowed) return rateLimitExceededResponse(rl);

    const { slug } = await params;
    if (!slug || !isValidSlug(slug)) {
      return NextResponse.json(
        { success: false, error: "Valid portfolio slug is required" },
        { status: 400 }
      );
    }

    const [project] = await db
      .select()
      .from(portfolioItems)
      .where(and(eq(portfolioItems.slug, slug), eq(portfolioItems.isActive, true)))
      .limit(1);

    if (!project) {
      return NextResponse.json(
        { success: false, error: "Portfolio item not found" },
        { status: 404 }
      );
    }

    const relatedProjects = await db
      .select()
      .from(portfolioItems)
      .where(
        and(
          ne(portfolioItems.slug, slug),
          eq(portfolioItems.isActive, true),
          eq(portfolioItems.category, project.category)
        )
      )
      .orderBy(desc(portfolioItems.isFeatured), asc(portfolioItems.order))
      .limit(3);

    let relatedServices: unknown[] = [];
    if (project.relatedServiceSlugs && project.relatedServiceSlugs.length > 0) {
      const svcRows = await db
        .select({
          id: services.id,
          title: services.title,
          slug: services.slug,
          shortDescription: services.shortDescription,
          icon: services.icon,
          heroBadge: services.heroBadge,
        })
        .from(services)
        .where(
          and(
            inArray(services.slug, project.relatedServiceSlugs),
            eq(services.isActive, true)
          )
        );
      relatedServices = withLegacyIds(svcRows);
    }

    return NextResponse.json(
      {
        success: true,
        project: withLegacyId(project),
        relatedProjects: withLegacyIds(relatedProjects),
        relatedServices,
      },
      { headers: PUBLIC_CACHE_HEADERS }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: safeErrorMessage(error, "Failed to fetch portfolio item") },
      { status: 500 }
    );
  }
}
