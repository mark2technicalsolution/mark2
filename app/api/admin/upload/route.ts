import { readFormWithLimit } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { media } from "@/db/schema";
import { isCloudinaryConfigured, uploadToCloudinary } from "@/lib/cloudinary";
import {
  checkRateLimit,
  extractClientIp,
  isAllowedFileType,
  verifyFileMagicBytes,
  detectMimeFromMagicBytes,
  MAX_FILE_SIZE,
  safeErrorMessage,
} from "@/lib/validation";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  // Rate limit even auth-gated upload endpoints: a compromised/leaked admin
  // token could otherwise be used to spam uploads (storage-cost / DoS vector).
  // Limit: 20 uploads per 10 minutes per IP.
  const ip = extractClientIp(req);
  const rateLimit = await checkRateLimit(`upload:${ip}`, 20, 10 * 60 * 1000, {
    failClosed: true,
  });
  if (!rateLimit.allowed) {
    const retrySec = Math.ceil((rateLimit.retryAfterMs || 60000) / 1000);
    return NextResponse.json(
      { error: `Upload rate limit exceeded. Please try again in ${retrySec} seconds.` },
      { status: 429, headers: { "Retry-After": String(retrySec) } }
    );
  }

  // Guard: Cloudinary MUST be configured in production. Local-disk fallback is
  // silent data loss on Vercel (ephemeral filesystem — files disappear on
  // redeploy or across instances). Fail loudly rather than silently.
  if (process.env.NODE_ENV === "production" && !isCloudinaryConfigured()) {
    console.error(
      "[Upload] CRITICAL: Upload attempted in production without Cloudinary configured. " +
      "Files written to local disk on Vercel ARE NOT PERSISTED between deployments or instances. " +
      "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your Vercel environment."
    );
    return NextResponse.json(
      {
        error:
          "Media storage is not configured. Please contact the administrator to set up Cloudinary.",
      },
      { status: 503 }
    );
  }

  try {
    const input = await readFormWithLimit(req, MAX_FILE_SIZE + 64 * 1024);
    if (!input.ok) return input.response;
    const formData = input.data;
    const file = formData.get("file") as File | null;
    const rawFolder = (formData.get("folder") as string) || "mark";

    // Allowlist Cloudinary folder names to prevent path traversal / SSRF.
    // Reject anything that isn't a simple alphanumeric slug (optionally with hyphens/underscores).
    const ALLOWED_FOLDERS = new Set(["mark", "blog", "team", "portfolio", "products", "services", "clients", "settings", "misc"]);
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "mark";

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Check size limit
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit` },
        { status: 400 }
      );
    }

    // Validate file type and extension (extension + MIME check)
    const fileTypeCheck = isAllowedFileType(file.type || "", file.name);
    if (!fileTypeCheck.valid) {
      return NextResponse.json(
        { error: fileTypeCheck.reason },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Magic-byte / file signature verification.
    // Client-supplied filename and Content-Type are both spoofable —
    // this verifies the actual binary content against known file signatures.
    const magicCheck = verifyFileMagicBytes(buffer, file.type || "");
    if (!magicCheck.valid) {
      return NextResponse.json(
        { error: magicCheck.reason },
        { status: 400 }
      );
    }

    const verifiedMimeType = detectMimeFromMagicBytes(buffer) || file.type || "application/octet-stream";

    // Sanitize filename
    const ext = path.extname(file.name).toLowerCase() || ".png";
    const baseName = path
      .basename(file.name, path.extname(file.name))
      .replace(/[^a-zA-Z0-9-_]/g, "_")
      .toLowerCase()
      .slice(0, 100); // Limit filename length
    const uniqueFileName = `${crypto.randomUUID()}_${baseName}${ext}`;

    let publicUrl = "";
    let publicId = "";
    let width: number | undefined = undefined;
    let height: number | undefined = undefined;

    // Check if Cloudinary is configured
    if (isCloudinaryConfigured()) {
      try {
        const cloudinaryResult = await uploadToCloudinary(buffer, folder, baseName);
        publicUrl = cloudinaryResult.secure_url;
        publicId = cloudinaryResult.public_id;
        width = cloudinaryResult.width;
        height = cloudinaryResult.height;
      } catch {
        console.error("[Upload] Cloudinary upload failed");

        // In production the Vercel filesystem is ephemeral — files written to disk
        // disappear on redeploy or across function instances. Fail loudly rather
        // than silently accepting a file that will be lost.
        if (process.env.NODE_ENV === "production") {
          return NextResponse.json(
            { error: "Media upload failed. Please try again or contact the administrator." },
            { status: 503 }
          );
        }

        // Development only: fall back to local disk
        console.warn("[Upload] Falling back to local disk storage (development only).");
      }
    }

    // Fallback to local storage (development only — production blocked above)
    if (!publicUrl) {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });

      const filePath = path.join(uploadDir, uniqueFileName);
      await writeFile(filePath, buffer);

      publicUrl = `/uploads/${uniqueFileName}`;
    }

    const [mediaDoc] = await db
      .insert(media)
      .values({
        filename: uniqueFileName,
        originalName: file.name.slice(0, 255),
        url: publicUrl,
        publicId,
        size: file.size,
        mimeType: verifiedMimeType,
        width,
        height,
      })
      .returning();

    return NextResponse.json({
      success: true,
      url: publicUrl,
      publicId,
      storage: publicId ? "cloudinary" : "local",
      media: withLegacyId(mediaDoc),
    });
  } catch (error: unknown) {
    console.error("[Upload] Storage operation failed");
    return NextResponse.json(
      { error: safeErrorMessage(error, "Upload failed") },
      { status: 500 }
    );
  }
}
