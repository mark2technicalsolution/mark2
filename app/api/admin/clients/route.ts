import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc, desc } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { clients } from "@/db/schema";
import { isNonEmptyString, sanitizeText, safeErrorMessage } from "@/lib/validation";
import { isSafeUrl } from "@/lib/schemas";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const rows = await db
      .select()
      .from(clients)
      .orderBy(asc(clients.order), desc(clients.createdAt));
    return NextResponse.json({ success: true, clients: withLegacyIds(rows) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch clients") },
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
      name,
      slug,
      logoUrl,
      industry,
      website,
      tagline,
      description,
      aboutPartnership,
      servicesProvided,
      partnershipYear,
      companySize,
      location,
      testimonialQuote,
      testimonialAuthor,
      testimonialRole,
      testimonialPhoto,
      keyAchievements,
      technologies,
      erpTechnologyStack,
      erpModules,
      seoServices,
      caseStudySlug,
      isFeatured,
      isActive,
      order,
    } = body;

    if (!isNonEmptyString(name, 200)) {
      return NextResponse.json({ error: "Client name is required" }, { status: 400 });
    }

    const computedSlug = isNonEmptyString(slug, 200)
      ? sanitizeText(slug, 200)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      : sanitizeText(name, 200)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

    if (testimonialPhoto && (typeof testimonialPhoto !== "string" || !isSafeUrl(testimonialPhoto))) {
      return NextResponse.json(
        { error: "testimonialPhoto must be a relative path or use http/https protocol" },
        { status: 400 }
      );
    }

    const sanitizedErpStack =
      erpTechnologyStack && typeof erpTechnologyStack === "object"
        ? {
            frontend: Array.isArray(erpTechnologyStack.frontend)
              ? erpTechnologyStack.frontend.map((x: unknown) => sanitizeText(String(x), 100)).filter(Boolean)
              : [],
            backend: Array.isArray(erpTechnologyStack.backend)
              ? erpTechnologyStack.backend.map((x: unknown) => sanitizeText(String(x), 100)).filter(Boolean)
              : [],
            database: Array.isArray(erpTechnologyStack.database)
              ? erpTechnologyStack.database.map((x: unknown) => sanitizeText(String(x), 100)).filter(Boolean)
              : [],
            architecture: Array.isArray(erpTechnologyStack.architecture)
              ? erpTechnologyStack.architecture.map((x: unknown) => sanitizeText(String(x), 100)).filter(Boolean)
              : [],
          }
        : null;

    const [client] = await db
      .insert(clients)
      .values({
        name: sanitizeText(name, 200),
        slug: computedSlug,
        logoUrl: typeof logoUrl === "string" ? logoUrl.slice(0, 1000) : "",
        industry: isNonEmptyString(industry, 100)
          ? sanitizeText(industry, 100)
          : "Technology",
        website: typeof website === "string" ? website.slice(0, 1000) : "",
        tagline: typeof tagline === "string" ? sanitizeText(tagline, 500) : "",
        description:
          typeof description === "string" ? sanitizeText(description, 3000) : "",
        aboutPartnership:
          typeof aboutPartnership === "string"
            ? sanitizeText(aboutPartnership, 3000)
            : "",
        servicesProvided: Array.isArray(servicesProvided)
          ? servicesProvided
              .map((s: string) => sanitizeText(String(s), 100))
              .filter(Boolean)
          : [],
        partnershipYear:
          typeof partnershipYear === "string"
            ? sanitizeText(partnershipYear, 100)
            : "",
        companySize:
          typeof companySize === "string" ? sanitizeText(companySize, 100) : "",
        location: typeof location === "string" ? sanitizeText(location, 100) : "",
        testimonialQuote:
          typeof testimonialQuote === "string"
            ? sanitizeText(testimonialQuote, 2000)
            : "",
        testimonialAuthor:
          typeof testimonialAuthor === "string"
            ? sanitizeText(testimonialAuthor, 200)
            : "",
        testimonialRole:
          typeof testimonialRole === "string"
            ? sanitizeText(testimonialRole, 200)
            : "",
        testimonialPhoto:
          typeof testimonialPhoto === "string" ? testimonialPhoto.trim().slice(0, 1000) : "",
        keyAchievements: Array.isArray(keyAchievements)
          ? keyAchievements
              .map((k: string) => sanitizeText(String(k), 300))
              .filter(Boolean)
          : [],
        technologies: Array.isArray(technologies)
          ? technologies
              .map((t: string) => sanitizeText(String(t), 100))
              .filter(Boolean)
          : [],
        erpTechnologyStack: sanitizedErpStack,
        erpModules: Array.isArray(erpModules)
          ? erpModules.map((m: unknown) => sanitizeText(String(m), 200)).filter(Boolean)
          : [],
        seoServices: Array.isArray(seoServices)
          ? seoServices.map((s: unknown) => sanitizeText(String(s), 200)).filter(Boolean)
          : [],
        caseStudySlug:
          typeof caseStudySlug === "string" ? sanitizeText(caseStudySlug, 200) : "",
        isFeatured: isFeatured ?? true,
        isActive: isActive ?? true,
        order: typeof order === "number" ? order : 0,
      })
      .returning();

    revalidatePath("/clients");
    if (client.slug) {
      revalidatePath(`/clients/${client.slug}`);
    }
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json(
      { success: true, client: withLegacyId(client) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create client") },
      { status: 500 }
    );
  }
}
