import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, withLegacyIds } from "@/lib/db";
import { jobs } from "@/db/schema";
import { safeErrorMessage } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const department = searchParams.get("department")?.trim() || "";
    const workMode = searchParams.get("workMode")?.trim() || "";
    const employmentType = searchParams.get("employmentType")?.trim() || "";
    const experienceLevel = searchParams.get("experienceLevel")?.trim() || "";
    const location = searchParams.get("location")?.trim() || "";

    const conditions = [eq(jobs.status, "open")];

    if (department && department !== "all") {
      conditions.push(eq(jobs.department, department));
    }
    if (workMode && workMode !== "all") {
      conditions.push(eq(jobs.workMode, workMode as "Remote" | "Hybrid" | "On-site"));
    }
    if (employmentType && employmentType !== "all") {
      conditions.push(
        eq(
          jobs.employmentType,
          employmentType as "Full-time" | "Part-time" | "Contract" | "Internship"
        )
      );
    }
    if (experienceLevel && experienceLevel !== "all") {
      conditions.push(
        eq(
          jobs.experienceLevel,
          experienceLevel as "Entry Level" | "Mid Level" | "Senior" | "Lead / Principal"
        )
      );
    }
    if (location && location !== "all") {
      conditions.push(ilike(jobs.location, `%${location}%`));
    }
    if (q) {
      const pattern = `%${q}%`;
      const qFilter = or(
        ilike(jobs.title, pattern),
        ilike(jobs.summary, pattern),
        ilike(jobs.department, pattern),
        ilike(jobs.location, pattern),
        sql`${jobs.skills}::text ILIKE ${pattern}`
      );
      if (qFilter) conditions.push(qFilter);
    }

    const result = await db
      .select()
      .from(jobs)
      .where(and(...conditions))
      .orderBy(desc(jobs.isFeatured), asc(jobs.order), desc(jobs.createdAt));

    return NextResponse.json({ success: true, jobs: withLegacyIds(result) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch job openings") },
      { status: 500 }
    );
  }
}
