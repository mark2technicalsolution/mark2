import { NextRequest, NextResponse, after } from "next/server";
import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { messages, settings } from "@/db/schema";
import {
  extractClientIp,
  sanitizeText,
} from "@/lib/validation";
import { rateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";
import { logEvent, hashIdentifier } from "@/lib/logger";
import { contactSubmissionSchema } from "@/lib/schemas";

const MAX_CONTACT_BODY_BYTES = 16 * 1024; // 16 KB

async function sendResendNotification(params: {
  to: string;
  name: string;
  email: string;
  projectType: string;
  budgetRange: string;
  message: string;
  leadId: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const from = process.env.RESEND_FROM_EMAIL || "MARK2 <noreply@mark2.in>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        reply_to: params.email,
        subject: `New Project Inquiry from ${params.name} (${params.projectType})`,
        text: [
          `Lead ID: ${params.leadId}`,
          `Name: ${params.name}`,
          `Email: ${params.email}`,
          `Project Type: ${params.projectType}`,
          `Budget Range: ${params.budgetRange}`,
          "",
          "Message:",
          params.message,
        ].join("\n"),
      }),
    });
    if (!res.ok) {
      logEvent("error", "contact.email.failed", { status: res.status, leadId: params.leadId });
    }
  } catch (err) {
    logEvent("error", "contact.email.error", {
      leadId: params.leadId,
      error: err instanceof Error ? err.message : "unknown",
    });
  }
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Not configured — skip
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rl = await rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000, {
      failClosed: true,
    });
    if (!rl.allowed) {
      return rateLimitExceededResponse(
        rl,
        `Too many submissions. Please try again in ${Math.max(
          1,
          Math.ceil((rl.retryAfterMs ?? 60_000) / 1000)
        )} seconds.`
      );
    }

    // Enforce body size limit before parsing
    const contentLength = req.headers.get("content-length");
    if (contentLength && Number(contentLength) > MAX_CONTACT_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request body too large" },
        { status: 413 }
      );
    }

    const contentType = req.headers.get("content-type") || "";
    const isFormSubmit =
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data");
    let body: Record<string, unknown> = {};

    if (isFormSubmit) {
      const formData = await req.formData();
      body = Object.fromEntries(formData.entries());
    } else {
      const raw = await req.text();
      if (Buffer.byteLength(raw, "utf8") > MAX_CONTACT_BODY_BYTES) {
        return NextResponse.json({ error: "Request body too large" }, { status: 413 });
      }
      try {
        const value: unknown = JSON.parse(raw);
        if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
        body = value as Record<string, unknown>;
      } catch {
        return NextResponse.json({ error: "Expected a JSON object." }, { status: 400 });
      }
    }

    const {
      name,
      email,
      phone,
      projectType,
      budgetRange,
      message,
      honeypot,
      formLoadedAt,
      turnstileToken,
    } = body;

    // Honeypot & time-trap bot checks (silently accept)
    const elapsedMs =
      typeof formLoadedAt === "number" || typeof formLoadedAt === "string"
        ? Date.now() - Number(formLoadedAt)
        : null;
    const isTooFast = elapsedMs !== null && Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs < 1500;

    if (honeypot) {
      if (isFormSubmit) {
        return NextResponse.redirect(new URL("/contact?submitted=true", req.url), 303);
      }
      return NextResponse.json(
        { success: true, message: "Inquiry received successfully. We will get back to you shortly!" },
        { status: 201 }
      );
    }

    if (isTooFast) {
      if (isFormSubmit) return NextResponse.redirect(new URL("/contact?error=too_fast", req.url), 303);
      return NextResponse.json({ error: "Please wait a moment and submit again." }, { status: 429 });
    }

    // Optional Turnstile CAPTCHA check when TURNSTILE_SECRET_KEY is configured
    if (process.env.TURNSTILE_SECRET_KEY) {
      const validCaptcha = await verifyTurnstile(
        typeof turnstileToken === "string" ? turnstileToken : "",
        ip
      );
      if (!validCaptcha) {
        if (isFormSubmit) {
          return NextResponse.redirect(new URL("/contact?error=captcha_failed", req.url), 303);
        }
        return NextResponse.json({ error: "CAPTCHA verification failed." }, { status: 400 });
      }
    }

    // Schema validation (Zod) — keeps existing form-redirect UX intact
    const parsedContact = contactSubmissionSchema.safeParse({
      name: typeof name === "string" ? name : "",
      email: typeof email === "string" ? email : "",
      phone: typeof phone === "string" ? phone : "",
      projectType: typeof projectType === "string" && projectType.trim() ? projectType : "web",
      budgetRange: typeof budgetRange === "string" && budgetRange.trim() ? budgetRange : "₹1L - ₹5L",
      message: typeof message === "string" ? message : "",
      honeypot: typeof honeypot === "string" ? honeypot : "",
      formLoadedAt:
        typeof formLoadedAt === "number" || typeof formLoadedAt === "string"
          ? formLoadedAt
          : undefined,
      turnstileToken: typeof turnstileToken === "string" ? turnstileToken : undefined,
    });

    if (!parsedContact.success) {
      const firstIssue = parsedContact.error.issues[0];
      const field = firstIssue?.path?.[0];
      if (isFormSubmit) {
        const code =
          field === "email"
            ? "invalid_email"
            : field === "message"
              ? "invalid_message"
              : "invalid_name";
        return NextResponse.redirect(new URL(`/contact?error=${code}`, req.url), 303);
      }
      return NextResponse.json(
        { error: firstIssue?.message || "Invalid contact form submission." },
        { status: 400 }
      );
    }

    const fields = parsedContact.data;
    const sanitizedName = sanitizeText(fields.name, 100);
    const sanitizedEmail = fields.email.toLowerCase();
    const sanitizedPhone = sanitizeText(fields.phone, 50);
    const sanitizedProjectType = sanitizeText(fields.projectType, 100);
    const sanitizedBudget = sanitizeText(fields.budgetRange, 100);
    const sanitizedMessage = sanitizeText(fields.message, 5000);

    // Serialize identical enquiries. A rolled-back insert must remain retryable.
    const newMessage = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${JSON.stringify([sanitizedEmail, sanitizedMessage])}::text, 0))`);
      const [existing] = await tx.select({ id: messages.id }).from(messages).where(and(
        eq(messages.email, sanitizedEmail),
        eq(messages.message, sanitizedMessage),
        gte(messages.createdAt, sql`now() - interval '10 minutes'`),
      )).limit(1);
      if (existing) return null;

      const [created] = await tx.insert(messages).values({
        name: sanitizedName,
        email: sanitizedEmail,
        phone: sanitizedPhone,
        projectType: sanitizedProjectType,
        budgetRange: sanitizedBudget,
        message: sanitizedMessage,
        status: "new",
      }).returning({ id: messages.id });
      return created;
    });
    if (!newMessage) {
      if (isFormSubmit) {
        return NextResponse.redirect(new URL("/contact?submitted=true", req.url), 303);
      }
      return NextResponse.json(
        {
          success: true,
          message: "Your inquiry was already received. We will get back to you shortly!",
        },
        { status: 200 }
      );
    }

    logEvent("info", "contact.inquiry.created", {
      leadId: newMessage.id,
      emailHash: hashIdentifier(sanitizedEmail),
    });

    // Non-blocking email notification via Next.js after()
    after(async () => {
      if (!process.env.RESEND_API_KEY) return;
      const [currentSettings] = await db.select({ contactEmail: settings.contactEmail }).from(settings).limit(1);
      const destinationEmail = process.env.CONTACT_NOTIFICATION_EMAIL || currentSettings?.contactEmail || "hello@mark2.in";
      await sendResendNotification({
        to: destinationEmail,
        name: sanitizedName,
        email: sanitizedEmail,
        projectType: sanitizedProjectType,
        budgetRange: sanitizedBudget,
        message: sanitizedMessage,
        leadId: newMessage.id,
      });
    });

    if (isFormSubmit) {
      return NextResponse.redirect(new URL("/contact?submitted=true", req.url), 303);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Inquiry received successfully. We will get back to you shortly!",
        id: newMessage.id,
      },
      { status: 201 }
    );
  } catch {
    const errorMsg = "Failed to submit inquiry. Please try again.";
    const contentType = req.headers.get("content-type") || "";
    if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      return NextResponse.redirect(new URL("/contact?error=submit_failed", req.url), 303);
    }
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
