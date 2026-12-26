import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { portfolioItems } from "@/db/schema";
import { isValidUuid, safeErrorMessage } from "@/lib/validation";

const ALLOWED_UPDATE_FIELDS = new Set([
  "title",
  "slug",
  "category",
  "clientName",
  "clientLogo",
  "industry",
  "oneLiner",
  "shortDescription",
  "fullDescription",
  "overview",
  "problem",
  "solution",
  "challenges",
  "solutions",
  "results",
  "techStack",
  "startDate",
  "launchDate",
  "durationLabel",
  "status",
  "teamMembers",
  "screenshots",
  "galleryImages",
  "liveUrl",
  "githubUrl",
  "testimonial",
  "isFeatured",
  "isActive",
  "order",
  "heroImage",
  "coverImage",
  "keyFeatures",
  "impactMetrics",
  "technologies",
  "relatedServiceSlugs",
  "metaTitle",
  "metaDescription",
  "keywords",
]);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { error: "Invalid portfolio ID format" },
        { status: 400 }
      );
    }

    const [item] = await db
      .select()
      .from(portfolioItems)
      .where(eq(portfolioItems.id, id))
      .limit(1);
    if (!item) {
      return NextResponse.json(
        { error: "Portfolio project not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, portfolio: withLegacyId(item) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch portfolio item") },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { error: "Invalid portfolio ID format" },
        { status: 400 }
      );
    }

    const body = await req.json();

    const sanitizedBody: Record<string, unknown> = { updatedAt: new Date() };
    for (const key of Object.keys(body)) {
      if (ALLOWED_UPDATE_FIELDS.has(key)) {
        sanitizedBody[key] = body[key];
      }
    }

    const [updated] = await db
      .update(portfolioItems)
      .set(sanitizedBody)
      .where(eq(portfolioItems.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Portfolio project not found" },
        { status: 404 }
      );
    }

    revalidatePath("/portfolio");
    revalidatePath(`/portfolio/${updated.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      success: true,
      portfolio: withLegacyId(updated),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update portfolio item") },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { error: "Invalid portfolio ID format" },
        { status: 400 }
      );
    }

    const [deleted] = await db
      .delete(portfolioItems)
      .where(eq(portfolioItems.id, id))
      .returning({ id: portfolioItems.id, slug: portfolioItems.slug });

    if (!deleted) {
      return NextResponse.json(
        { error: "Portfolio project not found" },
        { status: 404 }
      );
    }

    revalidatePath("/portfolio");
    if (deleted.slug) revalidatePath(`/portfolio/${deleted.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete portfolio item") },
      { status: 500 }
    );
  }
}
