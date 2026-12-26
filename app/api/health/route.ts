import { extractClientIp } from "@/lib/validation";
import { rateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const startedAt = Date.now();
  try {
    const limit = await rateLimit(`health:${extractClientIp(req)}`, 120, 60_000, { failClosed: true });
    if (!limit.allowed) return rateLimitExceededResponse(limit);
    const pool = getPool();
    await pool.query("SELECT 1");
    return NextResponse.json(
      {
        status: "ok",
        db: "connected",
        latencyMs: Date.now() - startedAt,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        db: "unreachable",
        latencyMs: Date.now() - startedAt,
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store", "Retry-After": "10" },
      }
    );
  }
}
