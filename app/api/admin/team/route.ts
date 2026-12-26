import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { teamMembers } from "@/db/schema";
import {
  isNonEmptyString,
  isValidSlug,
  sanitizeText,
  safeErrorMessage,
} from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const team = await db
      .select()
      .from(teamMembers)
      .orderBy(asc(teamMembers.order), asc(teamMembers.createdAt));
    return NextResponse.json({ success: true, team: withLegacyIds(team) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch team members") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, teamMembers);
    if (!input.ok) return input.response;
    const body = input.data;
    const {
      name,
      slug,
      role,
      specialization,
      photo,
      bio,
      techTags,
      socialLinks,
      yearsExperience,
      joinedDate,
      certifications,
      currentlyWorkingOn,
      quote,
      isActive,
      order,
    } = body;

    if (
      !isNonEmptyString(name, 100) ||
      !isNonEmptyString(slug, 100) ||
      !isNonEmptyString(role, 100) ||
      !isNonEmptyString(bio, 2000)
    ) {
      return NextResponse.json(
        { error: "Missing required team member fields" },
        { status: 400 }
      );
    }

    const cleanSlug = slug.toLowerCase().trim().replace(/\s+/g, "-");
    if (!isValidSlug(cleanSlug)) {
      return NextResponse.json(
        { error: "Invalid team member slug" },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select({ id: teamMembers.id })
      .from(teamMembers)
      .where(eq(teamMembers.slug, cleanSlug))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "A team member with this slug already exists" },
        { status: 400 }
      );
    }

    const [member] = await db
      .insert(teamMembers)
      .values({
        name: sanitizeText(name, 100),
        slug: cleanSlug,
        role: sanitizeText(role, 100),
        specialization: isNonEmptyString(specialization, 100)
          ? sanitizeText(specialization, 100)
          : sanitizeText(role, 100),
        photo: typeof photo === "string" ? photo.slice(0, 1000) : "",
        bio: sanitizeText(bio, 2000),
        techTags: Array.isArray(techTags)
          ? techTags.map((t: unknown) => sanitizeText(t, 50)).filter(Boolean)
          : [],
        socialLinks:
          typeof socialLinks === "object" && socialLinks !== null
            ? socialLinks
            : {},
        yearsExperience: Number(yearsExperience) || 3,
        joinedDate: isNonEmptyString(joinedDate, 50)
          ? sanitizeText(joinedDate, 50)
          : new Date().toISOString().slice(0, 7),
        certifications: Array.isArray(certifications)
          ? certifications.map((c: unknown) => sanitizeText(c, 100)).filter(Boolean)
          : [],
        currentlyWorkingOn: sanitizeText(currentlyWorkingOn || "", 200),
        quote: sanitizeText(quote || "", 500),
        isActive: isActive ?? true,
        order: typeof order === "number" ? order : 0,
      })
      .returning();

    revalidatePath("/team");
    revalidatePath("/");
    revalidatePath(`/team/${cleanSlug}`);
    revalidatePath("/admin/team");

    return NextResponse.json(
      { success: true, teamMember: withLegacyId(member) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create team member") },
      { status: 500 }
    );
  }
}
