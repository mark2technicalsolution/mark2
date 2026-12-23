import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyIds } from "@/lib/db";
import { jobApplications } from "@/db/schema";
import { isValidUuid, safeErrorMessage } from "@/lib/validation";

const VALID_APP_STATUSES = [
  "new",
  "reviewing",
  "shortlisted",
  "interviewing",
  "rejected",
  "hired",
] as const;

type AppStatus = (typeof VALID_APP_STATUSES)[number];

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";

    const conditions = [];
    if (jobId && jobId !== "all") {
      if (!isValidUuid(jobId)) {
        return NextResponse.json(
          { error: "Invalid jobId filter" },
          { status: 400 }
        );
      }
      conditions.push(eq(jobApplications.jobId, jobId));
    }
    if (
      status &&
      status !== "all" &&
      VALID_APP_STATUSES.includes(status as AppStatus)
    ) {
      conditions.push(eq(jobApplications.status, status as AppStatus));
    }

    const applications = await db
      .select()
      .from(jobApplications)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(jobApplications.createdAt));

    return NextResponse.json({
      success: true,
      applications: withLegacyIds(applications),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch job applications") },
      { status: 500 }
    );
  }
}
