import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { legalDocuments } from "@/db/schema";
import { defaultPrivacyDocument, defaultTermsDocument } from "@/lib/db-helpers";
import { safeErrorMessage, sanitizeText } from "@/lib/validation";

async function getOrCreateLegal(type: "privacy" | "terms") {
  const [existing] = await db
    .select()
    .from(legalDocuments)
    .where(eq(legalDocuments.type, type))
    .limit(1);
  if (existing) return existing;

  const fallback = type === "privacy" ? defaultPrivacyDocument : defaultTermsDocument;
  const [created] = await db
    .insert(legalDocuments)
    .values(fallback)
    .onConflictDoNothing({ target: legalDocuments.type })
    .returning();
  if (created) return created;

  const [retried] = await db
    .select()
    .from(legalDocuments)
    .where(eq(legalDocuments.type, type))
    .limit(1);
  return retried;
}

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const [privacy, terms] = await Promise.all([
      getOrCreateLegal("privacy"),
      getOrCreateLegal("terms"),
    ]);

    return NextResponse.json({
      success: true,
      privacy: privacy ? withLegacyId(privacy) : defaultPrivacyDocument,
      terms: terms ? withLegacyId(terms) : defaultTermsDocument,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch legal documents") },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, legalDocuments);
    if (!input.ok) return input.response;
    const body = input.data;
    const { type, data } = body;

    if (type !== "privacy" && type !== "terms") {
      return NextResponse.json(
        { error: "Invalid document type. Must be 'privacy' or 'terms'." },
        { status: 400 }
      );
    }

    if (!data || typeof data !== "object") {
      return NextResponse.json(
        { error: "Invalid document payload." },
        { status: 400 }
      );
    }

    const sections = Array.isArray(data.sections)
      ? data.sections
          .filter((s: any) => s && typeof s.title === "string" && typeof s.content === "string")
          .map((s: any, idx: number) => ({
            title: sanitizeText(s.title, 200),
            content: sanitizeText(s.content, 10000),
            order: typeof s.order === "number" ? s.order : idx + 1,
          }))
      : [];

    const updatePayload = {
      title: sanitizeText(
        data.title || (type === "privacy" ? "Privacy Policy" : "Terms & Conditions"),
        200
      ),
      subtitle: sanitizeText(data.subtitle || "", 500),
      badge: sanitizeText(data.badge || "Legal", 100),
      lastUpdated: sanitizeText(data.lastUpdated || "September 2026", 100),
      contactEmail: sanitizeText(data.contactEmail || "hello@mark2.in", 150),
      sections,
      updatedAt: new Date(),
    };

    const [updated] = await db
      .insert(legalDocuments)
      .values({ type, ...updatePayload })
      .onConflictDoUpdate({
        target: legalDocuments.type,
        set: updatePayload,
      })
      .returning();

    revalidatePath("/privacy");
    revalidatePath("/terms");
    revalidatePath("/admin/legal");

    return NextResponse.json({
      success: true,
      document: withLegacyId(updated),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update legal document") },
      { status: 500 }
    );
  }
}
