import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { requireRole } from "@/lib/auth-guard";
import { db, withLegacyId } from "@/lib/db";
import { settings } from "@/db/schema";
import { safeErrorMessage } from "@/lib/validation";
import { settingsUpdateSchema } from "@/lib/schemas";

const defaultStats = [
  { label: "Projects Shipped", value: 150, suffix: "+" },
  { label: "Happy Clients", value: 85, suffix: "+" },
  { label: "Satisfaction Rate", value: 98, suffix: "%" },
  { label: "Years Experience", value: 6, suffix: "+" },
];

export async function GET() {
  const auth = await requireRole("admin");
  if (!auth.authorized) return auth.response;

  try {
    let [current] = await db.select().from(settings).limit(1);
    if (!current) {
      [current] = await db
        .insert(settings)
        .values({ stats: defaultStats })
        .returning();
    }
    return NextResponse.json({ success: true, settings: withLegacyId(current) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch settings") },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole("admin");
  if (!auth.authorized) return auth.response;

  try {
    const rawBody = (await req.json()) as Record<string, unknown>;
    const { _id, id, __v, createdAt, updatedAt, ...body } = rawBody || {};
    void _id;
    void id;
    void __v;
    void createdAt;
    void updatedAt;

    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid settings payload",
          details: parsed.error.issues
            .slice(0, 5)
            .map((i) => `${i.path.join(".")}: ${i.message}`),
        },
        { status: 400 }
      );
    }

    const sanitizedUpdates = parsed.data as Partial<typeof settings.$inferInsert>;
    const [existing] = await db.select({ id: settings.id }).from(settings).limit(1);

    let updated;
    if (existing) {
      [updated] = await db
        .update(settings)
        .set({ ...sanitizedUpdates, updatedAt: new Date() })
        .where(eq(settings.id, existing.id))
        .returning();
    } else {
      [updated] = await db
        .insert(settings)
        .values({ ...sanitizedUpdates, stats: sanitizedUpdates.stats ?? defaultStats })
        .returning();
    }

    try {
      revalidatePath("/", "layout");
      revalidatePath("/contact");
      revalidatePath("/about");
      revalidateTag("settings", "max");
    } catch (e) {
      console.error("Cache revalidation error:", e);
    }

    return NextResponse.json({ success: true, settings: withLegacyId(updated) });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to update settings") },
      { status: 500 }
    );
  }
}
