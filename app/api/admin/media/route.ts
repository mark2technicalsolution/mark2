import { NextRequest, NextResponse } from "next/server";
import { count, desc, eq } from "drizzle-orm";
import { requireAdminSession, requireRole } from "@/lib/auth-guard";
import { db, withLegacyIds } from "@/lib/db";
import { media } from "@/db/schema";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { unlink } from "fs/promises";
import path from "path";
import { isValidUuid, safeErrorMessage } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const rawLimit = parseInt(searchParams.get("limit") || "100", 10);
    const limit = Math.min(Math.max(1, isNaN(rawLimit) ? 100 : rawLimit), 200);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

    const [rows, totalRows] = await Promise.all([
      db
        .select()
        .from(media)
        .orderBy(desc(media.createdAt))
        .offset((page - 1) * limit)
        .limit(limit),
      db.select({ value: count() }).from(media),
    ]);

    const total = Number(totalRows[0]?.value ?? 0);
    return NextResponse.json({
      success: true,
      media: withLegacyIds(rows),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch media") },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole("admin");
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || !isValidUuid(id)) {
      return NextResponse.json({ error: "Valid media ID is required" }, { status: 400 });
    }

    const [item] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!item) {
      return NextResponse.json({ error: "Media item not found" }, { status: 404 });
    }

    if (item.publicId) {
      try {
        await deleteFromCloudinary(item.publicId);
      } catch (err) {
        console.warn("Failed to delete from Cloudinary:", err);
      }
    } else if (item.filename) {
      try {
        const safeFilename = path.basename(item.filename);
        const uploadsDir = path.join(process.cwd(), "public", "uploads");
        const filePath = path.join(uploadsDir, safeFilename);
        if (filePath.startsWith(uploadsDir)) {
          await unlink(filePath);
        }
      } catch {
        // File may already be deleted or not found, ignore
      }
    }

    await db.delete(media).where(eq(media.id, id));

    return NextResponse.json({ success: true, message: "Media deleted successfully" });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete media") },
      { status: 500 }
    );
  }
}
