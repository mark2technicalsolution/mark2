import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { blogPosts } from "@/db/schema";
import {
  isNonEmptyString,
  isValidSlug,
  sanitizeText,
  safeErrorMessage,
} from "@/lib/validation";
import { sanitizeBlogContent } from "@/lib/blog-sanitize";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const posts = await db
      .select({
        id: blogPosts.id,
        title: blogPosts.title,
        slug: blogPosts.slug,
        excerpt: blogPosts.excerpt,
        featuredImage: blogPosts.featuredImage,
        category: blogPosts.category,
        tags: blogPosts.tags,
        author: blogPosts.author,
        status: blogPosts.status,
        metaTitle: blogPosts.metaTitle,
        metaDescription: blogPosts.metaDescription,
        readTime: blogPosts.readTime,
        views: blogPosts.views,
        publishedAt: blogPosts.publishedAt,
        createdAt: blogPosts.createdAt,
        updatedAt: blogPosts.updatedAt,
      })
      .from(blogPosts)
      .orderBy(desc(blogPosts.createdAt));

    return NextResponse.json({ success: true, posts: withLegacyIds(posts) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch blog posts") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const {
      title,
      slug,
      excerpt,
      content,
      featuredImage,
      category,
      tags,
      author,
      status,
      metaTitle,
      metaDescription,
      readTime,
    } = body;

    if (
      !isNonEmptyString(title, 200) ||
      !isNonEmptyString(slug, 200) ||
      !isNonEmptyString(excerpt, 2000) ||
      !isNonEmptyString(content, 100000)
    ) {
      return NextResponse.json(
        { error: "Missing or invalid required blog post fields" },
        { status: 400 }
      );
    }

    const sanitizedSlug = slug.toLowerCase().trim().replace(/\s+/g, "-");
    if (!isValidSlug(sanitizedSlug)) {
      return NextResponse.json({ error: "Invalid slug format" }, { status: 400 });
    }

    const [existing] = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(eq(blogPosts.slug, sanitizedSlug))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "A blog post with this slug already exists" },
        { status: 400 }
      );
    }

    const [post] = await db
      .insert(blogPosts)
      .values({
        title: sanitizeText(title, 200),
        slug: sanitizedSlug,
        excerpt: sanitizeText(excerpt, 2000),
        content: sanitizeBlogContent(content),
        featuredImage:
          typeof featuredImage === "string" ? featuredImage.slice(0, 1000) : "",
        category: isNonEmptyString(category, 100)
          ? sanitizeText(category, 100)
          : "Engineering",
        tags: Array.isArray(tags)
          ? tags.map((t: unknown) => sanitizeText(t, 50)).filter(Boolean)
          : [],
        author: {
          name: sanitizeText(author?.name || "Nexmool Team", 100),
          role: sanitizeText(author?.role || "Technical Architect", 100),
          avatar:
            typeof author?.avatar === "string"
              ? author.avatar.slice(0, 500)
              : undefined,
        },
        status: ["published", "draft"].includes(status) ? status : "draft",
        metaTitle: sanitizeText(metaTitle || title, 200),
        metaDescription: sanitizeText(metaDescription || excerpt, 500),
        readTime: sanitizeText(readTime || "5 min read", 50),
      })
      .returning();

    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json(
      { success: true, post: withLegacyId(post) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create blog post") },
      { status: 500 }
    );
  }
}
