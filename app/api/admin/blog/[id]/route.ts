import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { blogPosts } from "@/db/schema";
import {
  isValidUuid,
  isValidSlug,
  sanitizeText,
  safeErrorMessage,
} from "@/lib/validation";
import { sanitizeBlogContent } from "@/lib/blog-sanitize";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ error: "Invalid blog post ID" }, { status: 400 });
    }

    const [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.id, id))
      .limit(1);
    if (!post) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, post: withLegacyId(post) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch blog post") },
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
      return NextResponse.json({ error: "Invalid blog post ID" }, { status: 400 });
    }

    const body = await req.json();
    const allowedUpdates: Partial<typeof blogPosts.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (body.title !== undefined) allowedUpdates.title = sanitizeText(body.title, 200);
    if (body.slug !== undefined) {
      const slug = String(body.slug).toLowerCase().trim().replace(/\s+/g, "-");
      if (!isValidSlug(slug)) {
        return NextResponse.json({ error: "Invalid slug format" }, { status: 400 });
      }
      const [existing] = await db
        .select({ id: blogPosts.id })
        .from(blogPosts)
        .where(and(eq(blogPosts.slug, slug), ne(blogPosts.id, id)))
        .limit(1);
      if (existing) {
        return NextResponse.json(
          { error: "Slug already in use by another post" },
          { status: 400 }
        );
      }
      allowedUpdates.slug = slug;
    }
    if (body.excerpt !== undefined) allowedUpdates.excerpt = sanitizeText(body.excerpt, 2000);
    if (body.content !== undefined) allowedUpdates.content = sanitizeBlogContent(body.content);
    if (body.featuredImage !== undefined)
      allowedUpdates.featuredImage =
        typeof body.featuredImage === "string" ? body.featuredImage.slice(0, 1000) : "";
    if (body.category !== undefined) allowedUpdates.category = sanitizeText(body.category, 100);
    if (body.tags !== undefined && Array.isArray(body.tags)) {
      allowedUpdates.tags = body.tags.map((t: unknown) => sanitizeText(t, 50)).filter(Boolean);
    }
    if (body.author !== undefined && typeof body.author === "object" && body.author !== null) {
      allowedUpdates.author = {
        name: sanitizeText(body.author.name || "Nexmool Team", 100),
        role: sanitizeText(body.author.role || "Technical Architect", 100),
        avatar:
          typeof body.author.avatar === "string"
            ? body.author.avatar.slice(0, 500)
            : undefined,
      };
    }
    if (body.status !== undefined && ["published", "draft"].includes(body.status)) {
      allowedUpdates.status = body.status;
    }
    if (body.metaTitle !== undefined) allowedUpdates.metaTitle = sanitizeText(body.metaTitle, 200);
    if (body.metaDescription !== undefined)
      allowedUpdates.metaDescription = sanitizeText(body.metaDescription, 500);
    if (body.readTime !== undefined) allowedUpdates.readTime = sanitizeText(body.readTime, 50);

    const [updated] = await db
      .update(blogPosts)
      .set(allowedUpdates)
      .where(eq(blogPosts.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${updated.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, post: withLegacyId(updated) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update blog post") },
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
      return NextResponse.json({ error: "Invalid blog post ID" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(blogPosts)
      .where(eq(blogPosts.id, id))
      .returning({ id: blogPosts.id, slug: blogPosts.slug });

    if (!deleted) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    revalidatePath("/blog");
    if (deleted.slug) revalidatePath(`/blog/${deleted.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, message: "Blog post deleted successfully" });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete blog post") },
      { status: 500 }
    );
  }
}
