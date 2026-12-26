import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { portfolioItems } from "@/db/schema";
import { safeErrorMessage } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const rows = await db
      .select()
      .from(portfolioItems)
      .orderBy(asc(portfolioItems.order), desc(portfolioItems.createdAt));
    return NextResponse.json({ success: true, portfolio: withLegacyIds(rows) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch portfolio") },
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
      category,
      clientName,
      clientLogo,
      coverImage,
      heroImage,
      industry,
      oneLiner,
      shortDescription,
      fullDescription,
      overview,
      problem,
      solution,
      challenges,
      solutions,
      keyFeatures,
      impactMetrics,
      results,
      techStack,
      technologies,
      startDate,
      launchDate,
      durationLabel,
      status,
      teamMembers,
      screenshots,
      liveUrl,
      githubUrl,
      relatedServiceSlugs,
      testimonial,
      metaTitle,
      metaDescription,
      keywords,
      isFeatured,
      isActive,
      order,
    } = body;

    if (
      !title ||
      !slug ||
      !category ||
      !clientName ||
      !oneLiner ||
      !problem ||
      !solution
    ) {
      return NextResponse.json(
        { error: "Missing required portfolio fields" },
        { status: 400 }
      );
    }

    const cleanSlug = String(slug).toLowerCase().trim().replace(/\s+/g, "-");
    const [existing] = await db
      .select({ id: portfolioItems.id })
      .from(portfolioItems)
      .where(eq(portfolioItems.slug, cleanSlug))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "A portfolio project with this slug already exists" },
        { status: 400 }
      );
    }

    const [item] = await db
      .insert(portfolioItems)
      .values({
        title,
        slug: cleanSlug,
        category: category || "Website",
        clientName,
        clientLogo: clientLogo || "",
        coverImage: coverImage || "",
        heroImage: heroImage || "",
        industry: industry || "Technology",
        oneLiner,
        shortDescription: shortDescription || "",
        fullDescription: fullDescription || "",
        overview: overview || "",
        problem,
        solution,
        challenges: challenges || [],
        solutions: solutions || [],
        keyFeatures: keyFeatures || [],
        impactMetrics: impactMetrics || [],
        results: results || [],
        techStack: techStack || [],
        technologies: technologies || [],
        startDate: startDate || new Date().toISOString().slice(0, 7),
        launchDate: launchDate || new Date().toISOString().slice(0, 7),
        durationLabel: durationLabel || "3 Months",
        status: status || "completed",
        teamMembers: teamMembers || [],
        screenshots: screenshots || [],
        liveUrl: liveUrl || "",
        githubUrl: githubUrl || "",
        relatedServiceSlugs: relatedServiceSlugs || [],
        testimonial: testimonial || null,
        metaTitle: metaTitle || "",
        metaDescription: metaDescription || "",
        keywords: keywords || [],
        isFeatured: isFeatured ?? false,
        isActive: isActive ?? true,
        order: order ?? 0,
      })
      .returning();

    revalidatePath("/portfolio");
    revalidatePath(`/portfolio/${item.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json(
      { success: true, portfolio: withLegacyId(item) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create portfolio item") },
      { status: 500 }
    );
  }
}
