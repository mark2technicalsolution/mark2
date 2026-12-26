import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { teamMembers } from "@/db/schema";
import {
  isValidUuid,
  isValidSlug,
  sanitizeText,
  safeErrorMessage,
} from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { error: "Invalid team member ID" },
        { status: 400 }
      );
    }

    const [member] = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.id, id))
      .limit(1);
    if (!member) {
      return NextResponse.json(
        { error: "Team member not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      teamMember: withLegacyId(member),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch team member") },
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
      return NextResponse.json(
        { error: "Invalid team member ID" },
        { status: 400 }
      );
    }

    const input = await readContentBody(req, teamMembers);
    if (!input.ok) return input.response;
    const body = input.data;
    const allowedUpdates: Partial<typeof teamMembers.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (body.name !== undefined) allowedUpdates.name = sanitizeText(body.name, 100);
    if (body.slug !== undefined) {
      const cleanSlug = String(body.slug)
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-");
      if (!isValidSlug(cleanSlug)) {
        return NextResponse.json(
          { error: "Invalid team member slug" },
          { status: 400 }
        );
      }
      const [existing] = await db
        .select({ id: teamMembers.id })
        .from(teamMembers)
        .where(and(eq(teamMembers.slug, cleanSlug), ne(teamMembers.id, id)))
        .limit(1);
      if (existing) {
        return NextResponse.json(
          { error: "Another team member already uses this slug" },
          { status: 400 }
        );
      }
      allowedUpdates.slug = cleanSlug;
    }
    if (body.role !== undefined) allowedUpdates.role = sanitizeText(body.role, 100);
    if (body.specialization !== undefined)
      allowedUpdates.specialization = sanitizeText(body.specialization, 100);
    if (body.photo !== undefined)
      allowedUpdates.photo =
        typeof body.photo === "string" ? body.photo.slice(0, 1000) : "";
    if (body.bio !== undefined) allowedUpdates.bio = sanitizeText(body.bio, 2000);
    if (body.techTags !== undefined && Array.isArray(body.techTags)) {
      allowedUpdates.techTags = body.techTags
        .map((t: unknown) => sanitizeText(t, 50))
        .filter(Boolean);
    }
    if (
      body.socialLinks !== undefined &&
      typeof body.socialLinks === "object" &&
      body.socialLinks !== null
    ) {
      allowedUpdates.socialLinks = body.socialLinks;
    }
    if (body.yearsExperience !== undefined)
      allowedUpdates.yearsExperience = Number(body.yearsExperience) || 0;
    if (body.joinedDate !== undefined)
      allowedUpdates.joinedDate = sanitizeText(body.joinedDate, 50);
    if (body.certifications !== undefined && Array.isArray(body.certifications)) {
      allowedUpdates.certifications = body.certifications
        .map((c: unknown) => sanitizeText(c, 100))
        .filter(Boolean);
    }
    if (body.currentlyWorkingOn !== undefined)
      allowedUpdates.currentlyWorkingOn = sanitizeText(
        body.currentlyWorkingOn,
        200
      );
    if (body.quote !== undefined)
      allowedUpdates.quote = sanitizeText(body.quote, 500);
    if (body.isActive !== undefined)
      allowedUpdates.isActive = Boolean(body.isActive);
    if (body.order !== undefined)
      allowedUpdates.order = typeof body.order === "number" ? body.order : 0;

    const [updated] = await db
      .update(teamMembers)
      .set(allowedUpdates)
      .where(eq(teamMembers.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Team member not found" },
        { status: 404 }
      );
    }

    revalidatePath("/team");
    revalidatePath("/");
    revalidatePath(`/team/${updated.slug}`);
    revalidatePath("/admin/team");

    return NextResponse.json({
      success: true,
      teamMember: withLegacyId(updated),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update team member") },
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
        { error: "Invalid team member ID" },
        { status: 400 }
      );
    }

    const [deleted] = await db
      .delete(teamMembers)
      .where(eq(teamMembers.id, id))
      .returning({ id: teamMembers.id, slug: teamMembers.slug });

    if (!deleted) {
      return NextResponse.json(
        { error: "Team member not found" },
        { status: 404 }
      );
    }

    revalidatePath("/team");
    revalidatePath("/");
    if (deleted.slug) revalidatePath(`/team/${deleted.slug}`);
    revalidatePath("/admin/team");

    return NextResponse.json({
      success: true,
      message: "Team member deleted successfully",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete team member") },
      { status: 500 }
    );
  }
}
