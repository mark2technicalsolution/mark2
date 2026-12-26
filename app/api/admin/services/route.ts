import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { services } from "@/db/schema";
import { safeErrorMessage, isValidSlug } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const rows = await db
      .select()
      .from(services)
      .orderBy(asc(services.order), asc(services.createdAt));
    return NextResponse.json({ success: true, services: withLegacyIds(rows) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch services") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const {
      title,
      slug,
      tagline,
      heroBadge,
      icon,
      shortDescription,
      fullDescription,
      targetAudience,
      problemsSolved,
      features,
      deliverables,
      benefits,
      process,
      technologies,
      whyChooseUs,
      faqs,
      relatedServiceSlugs,
      metaTitle,
      metaDescription,
      keywords,
      featuredImage,
      order,
      isActive,
    } = body;

    if (!title || !slug || !shortDescription || !fullDescription) {
      return NextResponse.json(
        { error: "Missing required service fields" },
        { status: 400 }
      );
    }

    const normalizedSlug = slug.toLowerCase().trim().replace(/\s+/g, "-");
    if (!isValidSlug(normalizedSlug)) {
      return NextResponse.json(
        {
          error:
            "Invalid slug format. Use only lowercase letters, numbers, and hyphens.",
        },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select({ id: services.id })
      .from(services)
      .where(eq(services.slug, normalizedSlug))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "A service with this slug already exists" },
        { status: 400 }
      );
    }

    const [service] = await db
      .insert(services)
      .values({
        title,
        slug: normalizedSlug,
        tagline: tagline || "",
        heroBadge: heroBadge || "ENGINEERING & DEVELOPMENT",
        icon: icon || "Globe",
        shortDescription,
        fullDescription,
        targetAudience: targetAudience || [],
        problemsSolved: problemsSolved || [],
        features: features || [],
        deliverables: deliverables || [],
        benefits: benefits || [],
        process: process || [],
        technologies: technologies || [],
        whyChooseUs: whyChooseUs || [],
        faqs: faqs || [],
        relatedServiceSlugs: relatedServiceSlugs || [],
        metaTitle: metaTitle || "",
        metaDescription: metaDescription || "",
        keywords: keywords || [],
        featuredImage: featuredImage || "",
        order: order ?? 0,
        isActive: isActive ?? true,
      })
      .returning();

    revalidatePath("/services");
    revalidatePath(`/services/${service.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json(
      { success: true, service: withLegacyId(service) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create service") },
      { status: 500 }
    );
  }
}
