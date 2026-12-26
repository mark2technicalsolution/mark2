import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireAdminSession, requireRole } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { messages } from "@/db/schema";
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
      return NextResponse.json({ error: "Invalid message ID" }, { status: 400 });
    }

    const [message] = await db
      .select()
      .from(messages)
      .where(eq(messages.id, id))
      .limit(1);
    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      message: withLegacyId(message),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch message") },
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
      return NextResponse.json({ error: "Invalid message ID" }, { status: 400 });
    }

    const input = await readContentBody(req, messages);
    if (!input.ok) return input.response;
    const body = input.data;
    const allowedUpdates: Partial<typeof messages.$inferInsert> = {
      updatedAt: new Date(),
    };
    const validStatuses = [
      "new",
      "read",
      "in_progress",
      "completed",
      "spam",
      "contacted",
      "closed",
    ];
    if (body.status !== undefined && validStatuses.includes(body.status)) {
      allowedUpdates.status = body.status;
    }
    if (body.notes !== undefined) {
      allowedUpdates.notes = sanitizeText(body.notes, 5000);
    }
    if (body.name !== undefined) {
      allowedUpdates.name = sanitizeText(body.name, 100);
    }
    if (body.phone !== undefined) {
      allowedUpdates.phone = sanitizeText(body.phone, 50);
    }
    if (body.projectType !== undefined) {
      allowedUpdates.projectType = sanitizeText(body.projectType, 100);
    }
    if (body.budgetRange !== undefined) {
      allowedUpdates.budgetRange = sanitizeText(body.budgetRange, 100);
    }

    const [updated] = await db
      .update(messages)
      .set(allowedUpdates)
      .where(eq(messages.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: withLegacyId(updated),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update message") },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole("admin");
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "Invalid message ID" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(messages)
      .where(eq(messages.id, id))
      .returning({ id: messages.id });

    if (!deleted) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete message") },
      { status: 500 }
    );
  }
}
