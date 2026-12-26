import { z } from "zod";
import { extractClientIp } from "@/lib/validation";
import { rateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, withLegacyIds } from "@/lib/db";
import { jobs } from "@/db/schema";
import { safeErrorMessage } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const limit = await rateLimit(`careers-read:${extractClientIp(req)}`, 100, 60_000, { failClosed: true });
    if (!limit.allowed) return rateLimitExceededResponse(limit);
    const { searchParams } = new URL(req.url);
    const text = z.string().trim().max(120).optional();
    const filters = z.object({
      q: text, department: text, location: text, experienceLevel: text,
      workMode: z.enum(["", "all", "Remote", "Hybrid", "On-site"]).optional(),
      employmentType: z.enum(["", "all", "Full-time", "Part-time", "Contract", "Internship"]).optional(),
      page: z.coerce.number().int().min(1).max(10000).default(1),
      limit: z.coerce.number().int().min(1).max(200).default(100),
    }).safeParse(Object.fromEntries(searchParams));
    if (!filters.success) return NextResponse.json({ error: "Invalid job search filters" }, { status: 400 });
    const { q, department, location, experienceLevel, workMode, employmentType } = filters.data;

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
      .orderBy(desc(jobs.isFeatured), asc(jobs.order), desc(jobs.createdAt), asc(jobs.id))
      .limit(filters.data.limit).offset((filters.data.page - 1) * filters.data.limit);

    return NextResponse.json({ success: true, jobs: withLegacyIds(result) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch job openings") },
      { status: 500 }
    );
  }
}
