import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { clients } from "@/db/schema";
import { isValidUuid, sanitizeText, safeErrorMessage } from "@/lib/validation";
import { isSafeUrl } from "@/lib/schemas";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "Invalid client ID" }, { status: 400 });
    }

    const [client] = await db
      .select()
      .from(clients)
      .where(eq(clients.id, id))
      .limit(1);
    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, client: withLegacyId(client) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch client") },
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
      return NextResponse.json({ error: "Invalid client ID" }, { status: 400 });
    }

    const body = await req.json();
    const allowedUpdates: Partial<typeof clients.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (body.name !== undefined) allowedUpdates.name = sanitizeText(body.name, 200);
    if (body.slug !== undefined)
      allowedUpdates.slug = sanitizeText(body.slug, 200)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    if (body.logoUrl !== undefined)
      allowedUpdates.logoUrl =
        typeof body.logoUrl === "string" ? body.logoUrl.slice(0, 1000) : "";
    if (body.industry !== undefined)
      allowedUpdates.industry = sanitizeText(body.industry, 100);
    if (body.website !== undefined)
      allowedUpdates.website =
        typeof body.website === "string" ? body.website.slice(0, 1000) : "";
    if (body.tagline !== undefined)
      allowedUpdates.tagline = sanitizeText(body.tagline, 500);
    if (body.description !== undefined)
      allowedUpdates.description = sanitizeText(body.description, 3000);
    if (body.aboutPartnership !== undefined)
      allowedUpdates.aboutPartnership = sanitizeText(body.aboutPartnership, 3000);
    if (body.servicesProvided !== undefined && Array.isArray(body.servicesProvided)) {
      allowedUpdates.servicesProvided = body.servicesProvided
        .map((s: string) => sanitizeText(String(s), 100))
        .filter(Boolean);
    }
    if (body.partnershipYear !== undefined)
      allowedUpdates.partnershipYear = sanitizeText(body.partnershipYear, 100);
    if (body.companySize !== undefined)
      allowedUpdates.companySize = sanitizeText(body.companySize, 100);
    if (body.location !== undefined)
      allowedUpdates.location = sanitizeText(body.location, 100);
    if (body.testimonialQuote !== undefined)
      allowedUpdates.testimonialQuote = sanitizeText(body.testimonialQuote, 2000);
    if (body.testimonialAuthor !== undefined)
      allowedUpdates.testimonialAuthor = sanitizeText(body.testimonialAuthor, 200);
    if (body.testimonialRole !== undefined)
      allowedUpdates.testimonialRole = sanitizeText(body.testimonialRole, 200);
    if (body.testimonialPhoto !== undefined) {
      if (
        body.testimonialPhoto &&
        (typeof body.testimonialPhoto !== "string" || !isSafeUrl(body.testimonialPhoto))
      ) {
        return NextResponse.json(
          { error: "testimonialPhoto must be a relative path or use http/https protocol" },
          { status: 400 }
        );
      }
      allowedUpdates.testimonialPhoto =
        typeof body.testimonialPhoto === "string"
          ? body.testimonialPhoto.trim().slice(0, 1000)
          : "";
    }
    if (body.keyAchievements !== undefined && Array.isArray(body.keyAchievements)) {
      allowedUpdates.keyAchievements = body.keyAchievements
        .map((k: string) => sanitizeText(String(k), 300))
        .filter(Boolean);
    }
    if (body.technologies !== undefined && Array.isArray(body.technologies)) {
      allowedUpdates.technologies = body.technologies
        .map((t: string) => sanitizeText(String(t), 100))
        .filter(Boolean);
    }
    if (body.erpTechnologyStack !== undefined) {
      const stack = body.erpTechnologyStack;
      allowedUpdates.erpTechnologyStack =
        stack && typeof stack === "object"
          ? {
              frontend: Array.isArray(stack.frontend)
                ? stack.frontend.map((x: unknown) => sanitizeText(String(x), 100)).filter(Boolean)
                : [],
              backend: Array.isArray(stack.backend)
                ? stack.backend.map((x: unknown) => sanitizeText(String(x), 100)).filter(Boolean)
                : [],
              database: Array.isArray(stack.database)
                ? stack.database.map((x: unknown) => sanitizeText(String(x), 100)).filter(Boolean)
                : [],
              architecture: Array.isArray(stack.architecture)
                ? stack.architecture.map((x: unknown) => sanitizeText(String(x), 100)).filter(Boolean)
                : [],
            }
          : null;
    }
    if (body.erpModules !== undefined && Array.isArray(body.erpModules)) {
      allowedUpdates.erpModules = body.erpModules
        .map((m: unknown) => sanitizeText(String(m), 200))
        .filter(Boolean);
    }
    if (body.seoServices !== undefined && Array.isArray(body.seoServices)) {
      allowedUpdates.seoServices = body.seoServices
        .map((s: unknown) => sanitizeText(String(s), 200))
        .filter(Boolean);
    }
    if (body.caseStudySlug !== undefined)
      allowedUpdates.caseStudySlug = sanitizeText(body.caseStudySlug, 200);
    if (body.isFeatured !== undefined)
      allowedUpdates.isFeatured = Boolean(body.isFeatured);
    if (body.isActive !== undefined) allowedUpdates.isActive = Boolean(body.isActive);
    if (body.order !== undefined)
      allowedUpdates.order = typeof body.order === "number" ? body.order : 0;

    const [updated] = await db
      .update(clients)
      .set(allowedUpdates)
      .where(eq(clients.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    revalidatePath("/clients");
    if (updated.slug) {
      revalidatePath(`/clients/${updated.slug}`);
    }
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, client: withLegacyId(updated) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update client") },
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
      return NextResponse.json({ error: "Invalid client ID" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(clients)
      .where(eq(clients.id, id))
      .returning({ id: clients.id, slug: clients.slug });

    if (!deleted) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    revalidatePath("/clients");
    if (deleted.slug) {
      revalidatePath(`/clients/${deleted.slug}`);
    }
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      success: true,
      message: "Client deleted successfully",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete client") },
      { status: 500 }
    );
  }
}
