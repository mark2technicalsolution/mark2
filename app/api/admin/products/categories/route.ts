import { readContentBody } from "@/lib/content-input";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc, count, desc, eq, ilike, or } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyId, withLegacyIds } from "@/lib/db";
import { productCategories, products } from "@/db/schema";
import {
  isNonEmptyString,
  isValidUuid,
  sanitizeText,
  safeErrorMessage,
} from "@/lib/validation";

const DEFAULT_CATEGORIES = [
  "ERP",
  "CRM",
  "HRMS",
  "POS",
  "School",
  "Hospital",
  "Inventory",
  "Custom",
];

async function ensureDefaultCategories() {
  const [{ value: catCount }] = await db
    .select({ value: count() })
    .from(productCategories);

  if (Number(catCount) === 0) {
    const initialDocs = DEFAULT_CATEGORIES.map((name, index) => ({
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: `${name} System Platforms & Solutions`,
      order: index + 1,
      isDefault: true,
    }));
    await db
      .insert(productCategories)
      .values(initialDocs)
      .onConflictDoNothing({ target: productCategories.slug });
  }

  const distinctCats = await db
    .selectDistinct({ category: products.category })
    .from(products);

  const missingOps = distinctCats
    .map((r) => r.category)
    .filter((catName): catName is string => Boolean(catName && typeof catName === "string"))
    .map((catName) => ({
      name: catName.trim(),
      slug: catName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: `${catName} Platforms`,
      order: 99,
      isDefault: false,
    }));

  if (missingOps.length > 0) {
    await db
      .insert(productCategories)
      .values(missingOps)
      .onConflictDoNothing({ target: productCategories.slug });
  }
}

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    await ensureDefaultCategories();

    const categories = await db
      .select()
      .from(productCategories)
      .orderBy(asc(productCategories.order), asc(productCategories.name));

    return NextResponse.json({
      success: true,
      categories: withLegacyIds(categories),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch product categories") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const input = await readContentBody(req, productCategories);
    if (!input.ok) return input.response;
    const body = input.data;
    const { name, description } = body;

    if (!isNonEmptyString(name, 100)) {
      return NextResponse.json(
        { error: "Category name must be between 1 and 100 characters" },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();
    const cleanSlug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    if (!cleanSlug) {
      return NextResponse.json(
        { error: "Invalid category name resulting in empty slug" },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(productCategories)
      .where(
        or(
          eq(productCategories.slug, cleanSlug),
          ilike(productCategories.name, trimmedName)
        )
      )
      .limit(1);

    if (existing) {
      return NextResponse.json(
        {
          error: `Category "${existing.name}" already exists`,
          category: withLegacyId(existing),
        },
        { status: 409 }
      );
    }

    const [lastCategory] = await db
      .select({ order: productCategories.order })
      .from(productCategories)
      .orderBy(desc(productCategories.order))
      .limit(1);
    const nextOrder = (lastCategory?.order || 0) + 1;

    const [newCategory] = await db
      .insert(productCategories)
      .values({
        name: sanitizeText(trimmedName, 100),
        slug: cleanSlug,
        description:
          typeof description === "string" ? sanitizeText(description, 300) : "",
        order: nextOrder,
        isDefault: false,
      })
      .returning();

    revalidatePath("/admin/products");
    revalidatePath("/products");

    return NextResponse.json(
      { success: true, category: withLegacyId(newCategory) },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to create category") },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || !isValidUuid(id)) {
      return NextResponse.json(
        { error: "Valid category ID is required" },
        { status: 400 }
      );
    }

    const [category] = await db
      .select()
      .from(productCategories)
      .where(eq(productCategories.id, id))
      .limit(1);

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    const [{ value: usageCount }] = await db
      .select({ value: count() })
      .from(products)
      .where(eq(products.category, category.name));

    if (Number(usageCount) > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete category "${category.name}" because it is currently assigned to ${usageCount} product(s). Reassign them first.`,
        },
        { status: 400 }
      );
    }

    await db.delete(productCategories).where(eq(productCategories.id, id));

    revalidatePath("/admin/products");
    revalidatePath("/products");

    return NextResponse.json({
      success: true,
      message: `Category "${category.name}" deleted successfully`,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to delete category") },
      { status: 500 }
    );
  }
}
