import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { pricingTiers } from "@/db/schema";
import { isNonEmptyString, sanitizeText, safeErrorMessage } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const pricing = await db
      .select()
      .from(pricingTiers)
      .orderBy(asc(pricingTiers.order), asc(pricingTiers.createdAt));
    return NextResponse.json({
      success: true,
      pricing: withLegacyIds(pricing),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch pricing tiers") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, pricingTiers);
    if (!input.ok) return input.response;
    const body = input.data;
    const {
      name,
      price,
      period,
      description,
      features,
      isPopular,
      ctaText,
      ctaHref,
      order,
      isActive,
    } = body;

    if (
      !isNonEmptyString(name, 100) ||
      !isNonEmptyString(price, 50) ||
      !isNonEmptyString(description, 1000)
    ) {
      return NextResponse.json(
        { error: "Missing required pricing tier fields" },
        { status: 400 }
      );
    }

    const normalizedFeatures: Array<{ text: string; included: boolean }> =
      Array.isArray(features)
        ? features
            .map((f: any) => {
              if (typeof f === "string") {
                const text = sanitizeText(f, 200);
                return text ? { text, included: true } : null;
              }
              if (f && typeof f === "object") {
                const text = sanitizeText(f.text, 200);
                return text ? { text, included: f.included !== false } : null;
              }
              return null;
            })
            .filter((f): f is { text: string; included: boolean } => f !== null)
        : [];

    const [tier] = await db
      .insert(pricingTiers)
      .values({
        name: sanitizeText(name, 100),
        price: sanitizeText(price, 50),
        period: isNonEmptyString(period, 50)
          ? sanitizeText(period, 50)
          : "project",
        description: sanitizeText(description, 1000),
        features: normalizedFeatures,
        isPopular: Boolean(isPopular),
        ctaText: isNonEmptyString(ctaText, 50)
          ? sanitizeText(ctaText, 50)
          : "Get Started",
        ctaHref: typeof ctaHref === "string" ? ctaHref.slice(0, 200) : "/contact",
        order: typeof order === "number" ? order : 0,
        isActive: isActive ?? true,
      })
      .returning();

    return NextResponse.json(
      { success: true, pricingTier: withLegacyId(tier) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create pricing tier") },
      { status: 500 }
    );
  }
}
