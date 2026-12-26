import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { jobApplications } from "@/db/schema";
import { isValidUuid, sanitizeText, safeErrorMessage } from "@/lib/validation";

const VALID_APP_STATUSES = [
  "new",
  "reviewing",
  "shortlisted",
  "interviewing",
  "rejected",
  "hired",
] as const;

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { error: "Invalid application ID" },
        { status: 400 }
      );
    }

    const input = await readContentBody(req, jobApplications);
    if (!input.ok) return input.response;
    const body = input.data;

    const [existing] = await db
      .select()
      .from(jobApplications)
      .where(eq(jobApplications.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Application not found" },
        { status: 404 }
      );
    }

    const updates: Partial<typeof jobApplications.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (body.status !== undefined && VALID_APP_STATUSES.includes(body.status)) {
      updates.status = body.status;
    }
    if (body.notes !== undefined) {
      updates.notes = sanitizeText(body.notes, 3000);
    }
    if (body.rating !== undefined) {
      const parsedRating = Number(body.rating);
      if (
        Number.isFinite(parsedRating) &&
        parsedRating >= 0 &&
        parsedRating <= 5
      ) {
        updates.rating = Math.round(parsedRating);
      }
    }
    if (body.interviewDate !== undefined) {
      if (!body.interviewDate) {
        updates.interviewDate = null;
      } else {
        const dt = new Date(body.interviewDate);
        if (!Number.isNaN(dt.getTime())) {
          updates.interviewDate = dt;
        }
      }
    }
    if (body.interviewLink !== undefined) {
      const rawLink = String(body.interviewLink || "").trim();
      if (!rawLink) {
        updates.interviewLink = "";
      } else {
        try {
          const parsed = new URL(rawLink);
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return NextResponse.json(
              { error: "Invalid interview meeting link URL" },
              { status: 400 }
            );
          }
          updates.interviewLink = sanitizeText(parsed.toString(), 500);
        } catch {
          return NextResponse.json(
            { error: "Invalid interview meeting link URL" },
            { status: 400 }
          );
        }
      }
    }

    if (updates.status && updates.status !== existing.status) {
      const history = Array.isArray(existing.stageHistory)
        ? existing.stageHistory
        : [];
      updates.stageHistory = [
        ...history,
        { status: updates.status, changedAt: new Date().toISOString() },
      ];
    }

    const [updated] = await db
      .update(jobApplications)
      .set(updates)
      .where(eq(jobApplications.id, id))
      .returning();

    return NextResponse.json({
      success: true,
      application: withLegacyId(updated),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update application") },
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
      return NextResponse.json(
        { error: "Invalid application ID" },
        { status: 400 }
      );
    }

    const [deleted] = await db
      .delete(jobApplications)
      .where(eq(jobApplications.id, id))
      .returning({ id: jobApplications.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Application not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Application deleted" });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete application") },
      { status: 500 }
    );
  }
}
