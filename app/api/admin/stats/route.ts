import { NextResponse } from "next/server";
import { count, desc, eq } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth-guard";
import { db, withLegacyIds } from "@/lib/db";
import {
  blogPosts,
  clients,
  faqItems,
  jobApplications,
  jobs,
  media,
  messages,
  portfolioItems,
  pricingTiers,
  products,
  services,
  teamMembers,
  testimonials,
} from "@/db/schema";
import { safeErrorMessage } from "@/lib/validation";

async function countRows(table: any, whereClause?: any): Promise<number> {
  const query = db.select({ value: count() }).from(table);
  const rows = whereClause ? await query.where(whereClause) : await query;
  return Number(rows[0]?.value ?? 0);
}

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.authorized) return auth.response;

  try {
    const [
      servicesCount,
      productsCount,
      portfolioCount,
      clientsCount,
      testimonialsCount,
      teamCount,
      messagesTotal,
      messagesNew,
      blogCount,
      faqCount,
      pricingCount,
      mediaCount,
      jobsCount,
      applicationsNewCount,
      recentMessages,
      recentProjects,
    ] = await Promise.all([
      countRows(services),
      countRows(products),
      countRows(portfolioItems),
      countRows(clients),
      countRows(testimonials),
      countRows(teamMembers),
      countRows(messages),
      countRows(messages, eq(messages.status, "new")),
      countRows(blogPosts),
      countRows(faqItems),
      countRows(pricingTiers),
      countRows(media),
      countRows(jobs, eq(jobs.status, "open")),
      countRows(jobApplications, eq(jobApplications.status, "new")),
      db.select().from(messages).orderBy(desc(messages.createdAt)).limit(5),
      db.select().from(portfolioItems).orderBy(desc(portfolioItems.createdAt)).limit(4),
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        services: servicesCount,
        products: productsCount,
        portfolio: portfolioCount,
        clients: clientsCount,
        testimonials: testimonialsCount,
        team: teamCount,
        messages: messagesTotal,
        newMessages: messagesNew,
        blogs: blogCount,
        faqs: faqCount,
        pricing: pricingCount,
        media: mediaCount,
        openJobs: jobsCount,
        newApplications: applicationsNewCount,
      },
      recentMessages: withLegacyIds(recentMessages),
      recentProjects: withLegacyIds(recentProjects),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(error, "Failed to fetch dashboard statistics") },
      { status: 500 }
    );
  }
}
