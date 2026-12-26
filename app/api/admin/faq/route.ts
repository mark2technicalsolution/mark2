import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { faqItems } from "@/db/schema";
import { isNonEmptyString, sanitizeText, safeErrorMessage } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const faqs = await db
      .select()
      .from(faqItems)
      .orderBy(asc(faqItems.order), asc(faqItems.createdAt));
    return NextResponse.json({ success: true, faqs: withLegacyIds(faqs) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch FAQs") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, faqItems);
    if (!input.ok) return input.response;
    const body = input.data;
    const { question, answer, category, order, isActive } = body;

    if (!isNonEmptyString(question, 500) || !isNonEmptyString(answer, 5000)) {
      return NextResponse.json(
        { error: "Question and answer are required" },
        { status: 400 }
      );
    }

    const [item] = await db
      .insert(faqItems)
      .values({
        question: sanitizeText(question, 500),
        answer: sanitizeText(answer, 5000),
        category: isNonEmptyString(category, 100)
          ? sanitizeText(category, 100)
          : "General",
        order: typeof order === "number" ? order : 0,
        isActive: isActive ?? true,
      })
      .returning();

    return NextResponse.json(
      { success: true, faq: withLegacyId(item) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create FAQ") },
      { status: 500 }
    );
  }
}
