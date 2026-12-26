import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { asc, desc } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { testimonials } from "@/db/schema";
import { isNonEmptyString, sanitizeText, safeErrorMessage } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const rows = await db
      .select()
      .from(testimonials)
      .orderBy(asc(testimonials.order), desc(testimonials.createdAt));
    return NextResponse.json({
      success: true,
      testimonials: withLegacyIds(rows),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch testimonials") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, testimonials);
    if (!input.ok) return input.response;
    const body = input.data;
    const {
      clientName,
      company,
      role,
      photo,
      review,
      rating,
      isFeatured,
      isActive,
      order,
    } = body;

    if (
      !isNonEmptyString(clientName, 100) ||
      !isNonEmptyString(company, 100) ||
      !isNonEmptyString(review, 3000)
    ) {
      return NextResponse.json(
        { error: "Missing required testimonial fields" },
        { status: 400 }
      );
    }

    const parsedRating = Number(rating);
    const validRating = Number.isFinite(parsedRating)
      ? Math.min(Math.max(parsedRating, 1), 5)
      : 5;

    const [testimonial] = await db
      .insert(testimonials)
      .values({
        clientName: sanitizeText(clientName, 100),
        company: sanitizeText(company, 100),
        role: isNonEmptyString(role, 100) ? sanitizeText(role, 100) : "Client",
        photo: typeof photo === "string" ? photo.slice(0, 1000) : "",
        review: sanitizeText(review, 3000),
        rating: validRating,
        isFeatured: isFeatured ?? true,
        isActive: isActive ?? true,
        order: typeof order === "number" ? order : 0,
      })
      .returning();

    return NextResponse.json(
      { success: true, testimonial: withLegacyId(testimonial) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create testimonial") },
      { status: 500 }
    );
  }
}
