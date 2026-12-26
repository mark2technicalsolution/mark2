import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { requireAdminSession, requireRole } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { messages } from "@/db/schema";
import {
  isNonEmptyString,
  isValidEmail,
  isValidUuid,
  sanitizeText,
  safeErrorMessage,
} from "@/lib/validation";
import { parseBoundedInt } from "@/lib/utils";

const VALID_STATUSES = [
  "new",
  "read",
  "in_progress",
  "completed",
  "spam",
  "contacted",
  "closed",
] as const;

type MessageStatus = (typeof VALID_STATUSES)[number];

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const projectType = searchParams.get("projectType");
    const limit = parseBoundedInt(searchParams.get("limit"), 100, 1, 200);
    const page = parseBoundedInt(searchParams.get("page"), 1, 1, 10000);

    const conditions = [];
    if (status && status !== "all" && VALID_STATUSES.includes(status as MessageStatus)) {
      conditions.push(eq(messages.status, status as MessageStatus));
    }
    if (projectType && projectType !== "all") {
      conditions.push(eq(messages.projectType, projectType));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, totalRows] = await Promise.all([
      db
        .select()
        .from(messages)
        .where(whereClause)
        .orderBy(desc(messages.createdAt))
        .offset((page - 1) * limit)
        .limit(limit),
      db.select({ value: count() }).from(messages).where(whereClause),
    ]);

    const total = Number(totalRows[0]?.value ?? 0);
    return NextResponse.json({
      success: true,
      messages: withLegacyIds(rows),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch messages") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, messages);
    if (!input.ok) return input.response;
    const body = input.data;
    const { name, email, phone, projectType, budgetRange, message, status, notes } = body;

    if (!isNonEmptyString(name, 100)) {
      return NextResponse.json(
        { error: "Client name is required (up to 100 characters)" },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "A valid email address is required" },
        { status: 400 }
      );
    }

    const leadStatus: MessageStatus =
      status && VALID_STATUSES.includes(status) ? status : "new";

    const [newLead] = await db
      .insert(messages)
      .values({
        name: sanitizeText(name, 100),
        email: String(email).trim().toLowerCase(),
        phone: phone ? sanitizeText(phone, 50) : "",
        projectType: sanitizeText(projectType || "web", 100),
        budgetRange: sanitizeText(budgetRange || "$10k - $25k", 100),
        message: sanitizeText(
          message || "Inbound inquiry logged manually via admin panel",
          5000
        ),
        status: leadStatus,
        notes: notes ? sanitizeText(notes, 5000) : "",
      })
      .returning();

    return NextResponse.json(
      { success: true, message: withLegacyId(newLead) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create lead") },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, messages);
    if (!input.ok) return input.response;
    const body = input.data;
    const { ids, status } = body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: "At least one lead ID is required for bulk update" },
        { status: 400 }
      );
    }

    if (ids.length > 200) {
      return NextResponse.json(
        { error: "Too many IDs in bulk update (max 200)" },
        { status: 400 }
      );
    }

    if (!ids.every((id: unknown) => isValidUuid(id))) {
      return NextResponse.json(
        { error: "One or more invalid lead IDs" },
        { status: 400 }
      );
    }

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status provided for update" },
        { status: 400 }
      );
    }

    const updated = await db
      .update(messages)
      .set({ status: status as MessageStatus, updatedAt: new Date() })
      .where(inArray(messages.id, ids))
      .returning({ id: messages.id });

    return NextResponse.json({
      success: true,
      modifiedCount: updated.length,
      message: `Successfully updated ${updated.length} lead(s) to ${status}`,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to bulk update leads") },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole("admin");
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, messages);
    if (!input.ok) return input.response;
    const body = input.data;
    const { ids } = body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: "At least one lead ID is required for bulk deletion" },
        { status: 400 }
      );
    }

    if (ids.length > 200) {
      return NextResponse.json(
        { error: "Too many IDs in bulk delete (max 200)" },
        { status: 400 }
      );
    }
    if (!ids.every((id: unknown) => isValidUuid(id))) {
      return NextResponse.json(
        { error: "One or more invalid lead IDs" },
        { status: 400 }
      );
    }

    const deleted = await db
      .delete(messages)
      .where(inArray(messages.id, ids))
      .returning({ id: messages.id });

    return NextResponse.json({
      success: true,
      deletedCount: deleted.length,
      message: `Successfully deleted ${deleted.length} lead(s)`,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to bulk delete leads") },
      { status: 500 }
    );
  }
}
