/**
 * lib/rate-limit.ts — Pluggable, serverless-safe rate limiter
 *
 * Primary: Upstash Redis REST (sliding window via ZREMRANGEBYSCORE/ZADD/ZCARD)
 *          when UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set.
 * Fallback: PostgreSQL `rate_limits` table with atomic ON CONFLICT upsert.
 *
 * Supports `failClosed: true` for sensitive endpoints (login, contact, upload).
 */

import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";

export interface RateLimitOptions {
  failClosed?: boolean;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number; // Unix epoch ms
  retryAfterMs?: number;
  unavailable?: boolean;
}

function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const resetSec = Math.ceil(result.resetAt / 1000);
  const headers: Record<string, string> = {
    "RateLimit-Limit": String(result.limit),
    "RateLimit-Remaining": String(Math.max(0, result.remaining)),
    "RateLimit-Reset": String(resetSec),
  };
  if (!result.allowed && result.retryAfterMs !== undefined) {
    headers["Retry-After"] = String(Math.max(1, Math.ceil(result.retryAfterMs / 1000)));
  }
  return headers;
}

export function rateLimitExceededResponse(
  result: RateLimitResult,
  message?: string
): NextResponse {
  const retrySec = Math.max(1, Math.ceil((result.retryAfterMs ?? 60_000) / 1000));
  return NextResponse.json(
    {
      error:
        result.unavailable ? "Temporarily unavailable. Please try again." : message ??
        `Too many requests. Please try again in ${retrySec} seconds.`,
    },
    {
      status: result.unavailable ? 503 : 429,
      headers: rateLimitHeaders(result),
    }
  );
}

async function checkUpstashSlidingWindow(
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const now = Date.now();
  const windowStart = now - windowMs;
  const member = `${now}:${globalThis.crypto.randomUUID()}`;
  const redisKey = `rl:${key}`;

  const commands = [
    ["ZREMRANGEBYSCORE", redisKey, "0", String(windowStart)],
    ["ZADD", redisKey, String(now), member],
    ["ZCARD", redisKey],
    ["PEXPIRE", redisKey, String(windowMs)],
  ];

  const res = await fetch(`${url}/multi-exec`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });

  if (!res.ok) {
    throw new Error(`Upstash REST error: ${res.status}`);
  }

  const data = await res.json();
  if (!Array.isArray(data) || data.length !== commands.length ||
      data.some(command => command?.error || !Number.isInteger(command?.result))) {
    throw new Error("Rate limit transaction failed");
  }
  const count = data[2].result as number;
  const resetAt = now + windowMs;
  const allowed = count <= maxAttempts;

  return {
    allowed,
    limit: maxAttempts,
    remaining: Math.max(0, maxAttempts - count),
    resetAt,
    retryAfterMs: allowed ? undefined : windowMs,
  };
}

export async function checkPostgresRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<RateLimitResult> {
  const { db } = await import("@/lib/db");
  const { rateLimits } = await import("@/db/schema");

  const now = new Date();
  const windowEnd = new Date(now.getTime() + windowMs);

  const [entry] = await db
    .insert(rateLimits)
    .values({
      key,
      count: 1,
      resetAt: windowEnd,
    })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`CASE WHEN ${rateLimits.resetAt} <= ${now} THEN 1 ELSE ${rateLimits.count} + 1 END`,
        resetAt: sql`CASE WHEN ${rateLimits.resetAt} <= ${now} THEN ${windowEnd} ELSE ${rateLimits.resetAt} END`,
      },
    })
    .returning({
      count: rateLimits.count,
      resetAt: rateLimits.resetAt,
    });

  if (!entry) {
    return {
      allowed: true,
      limit: maxAttempts,
      remaining: maxAttempts - 1,
      resetAt: windowEnd.getTime(),
    };
  }

  const resetAtMs = new Date(entry.resetAt).getTime();
  const retryAfterMs = Math.max(resetAtMs - now.getTime(), 0);
  const allowed = entry.count <= maxAttempts;

  return {
    allowed,
    limit: maxAttempts,
    remaining: Math.max(0, maxAttempts - entry.count),
    resetAt: resetAtMs,
    retryAfterMs: allowed ? undefined : retryAfterMs,
  };
}

export async function rateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number,
  options: RateLimitOptions = {}
): Promise<RateLimitResult> {
  const { failClosed = false } = options;

  try {
    if (
      process.env.UPSTASH_REDIS_REST_URL &&
      process.env.UPSTASH_REDIS_REST_TOKEN
    ) {
      return await checkUpstashSlidingWindow(key, maxAttempts, windowMs);
    }
    return await checkPostgresRateLimit(key, maxAttempts, windowMs);
  } catch {
    console.warn("[rateLimit] Provider unavailable");
    if (failClosed) {
      return {
        allowed: false,
        unavailable: true,
        limit: maxAttempts,
        remaining: 0,
        resetAt: Date.now() + 60_000,
        retryAfterMs: 60_000,
      };
    }
    return {
      allowed: true,
      limit: maxAttempts,
      remaining: maxAttempts,
      resetAt: Date.now() + windowMs,
    };
  }
}
