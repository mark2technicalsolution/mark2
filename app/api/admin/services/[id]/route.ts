import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { services } from "@/db/schema";
import { isValidUuid, safeErrorMessage } from "@/lib/validation";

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
        { error: "Invalid service ID format" },
        { status: 400 }
      );
    }

    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.id, id))
      .limit(1);
    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, service: withLegacyId(service) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch service") },
      { status: 500 }
    );
  }
}

const ALLOWED_UPDATE_FIELDS = new Set([
  "title",
  "slug",
  "tagline",
  "heroBadge",
  "icon",
  "shortDescription",
  "fullDescription",
  "targetAudience",
  "problemsSolved",
  "features",
  "deliverables",
  "benefits",
  "process",
  "technologies",
  "whyChooseUs",
  "faqs",
  "relatedServiceSlugs",
  "metaTitle",
  "metaDescription",
  "keywords",
  "featuredImage",
  "order",
  "isActive",
]);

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
        { error: "Invalid service ID format" },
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
      .update(services)
      .set(sanitizedBody)
      .where(eq(services.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    revalidatePath("/services");
    revalidatePath(`/services/${updated.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, service: withLegacyId(updated) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update service") },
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
        { error: "Invalid service ID format" },
        { status: 400 }
      );
    }

    const [deleted] = await db
      .delete(services)
      .where(eq(services.id, id))
      .returning({ id: services.id, slug: services.slug });

    if (!deleted) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    revalidatePath("/services");
    if (deleted.slug) revalidatePath(`/services/${deleted.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete service") },
      { status: 500 }
    );
  }
}
