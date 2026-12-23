import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, withLegacyId } from "@/lib/db";
import { jobs } from "@/db/schema";
import { isValidSlug, safeErrorMessage } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!isValidSlug(slug)) {
      return NextResponse.json({ error: "Invalid job slug" }, { status: 400 });
    }

    const [job] = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.slug, slug), eq(jobs.status, "open")))
      .limit(1);

    if (!job) {
      return NextResponse.json({ error: "Job opening not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, job: withLegacyId(job) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch job opening") },
      { status: 500 }
    );
  }
}
