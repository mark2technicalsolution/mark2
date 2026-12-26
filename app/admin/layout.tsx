import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth-guard";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ToastProvider } from "@/components/admin/Toast";
import { count, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { messages } from "@/db/schema";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel | MARK2",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireAdminSession();
  if (!auth.authorized) redirect("/admin/login");
  const session = auth.session;

  let unreadCount = 0;
  if (session) {
    try {
      const [row] = await db
        .select({ value: count() })
        .from(messages)
        .where(eq(messages.status, "new"));
      unreadCount = Number(row?.value ?? 0);
    } catch {
      // ignore
    }
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-surface-2 text-text-primary flex flex-col lg:flex-row">
        {session && (
          <AdminSidebar
            userEmail={session.email}
            userName={session.name || "Administrator"}
            unreadMessagesCount={unreadCount}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-surface-2">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
