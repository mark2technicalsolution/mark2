import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { faqItems } from "@/db/schema";
import { isValidUuid, sanitizeText, safeErrorMessage } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "Invalid FAQ ID" }, { status: 400 });
    }

    const [faq] = await db
      .select()
      .from(faqItems)
      .where(eq(faqItems.id, id))
      .limit(1);
    if (!faq) {
      return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, faq: withLegacyId(faq) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch FAQ") },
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
      return NextResponse.json({ error: "Invalid FAQ ID" }, { status: 400 });
    }

    const body = await req.json();
    const allowedUpdates: Partial<typeof faqItems.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (body.question !== undefined)
      allowedUpdates.question = sanitizeText(body.question, 500);
    if (body.answer !== undefined)
      allowedUpdates.answer = sanitizeText(body.answer, 5000);
    if (body.category !== undefined)
      allowedUpdates.category = sanitizeText(body.category, 100);
    if (body.order !== undefined)
      allowedUpdates.order = typeof body.order === "number" ? body.order : 0;
    if (body.isActive !== undefined)
      allowedUpdates.isActive = Boolean(body.isActive);

    const [updated] = await db
      .update(faqItems)
      .set(allowedUpdates)
      .where(eq(faqItems.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/pricing");

    return NextResponse.json({ success: true, faq: withLegacyId(updated) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update FAQ") },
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
      return NextResponse.json({ error: "Invalid FAQ ID" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(faqItems)
      .where(eq(faqItems.id, id))
      .returning({ id: faqItems.id });

    if (!deleted) {
      return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/pricing");

    return NextResponse.json({
      success: true,
      message: "FAQ deleted successfully",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete FAQ") },
      { status: 500 }
    );
  }
}
