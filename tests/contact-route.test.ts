import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/contact/route";
import { requireAdminSession } from "@/lib/auth-guard";

const mocks = vi.hoisted(() => ({
  transaction: vi.fn(),
  session: vi.fn(),
  limit: vi.fn(),
  after: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ db: { transaction: mocks.transaction } }));
vi.mock("@/lib/auth", () => ({ getSession: mocks.session }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: mocks.limit }));
vi.mock("next/server", async (original) => ({ ...await original<typeof import("next/server")>(), after: mocks.after }));

const fields = { name: "Test", email: "test@example.invalid", message: "Test enquiry" };
function send(body: string, type = "application/json") {
  return POST(new NextRequest("http://localhost/api/contact", {
    method: "POST", headers: { "content-type": type }, body,
  }));
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TURNSTILE_SECRET_KEY", "");
  mocks.limit.mockResolvedValue({ allowed: true });
});

describe("contact route", () => {
  it("rejects malformed JSON and invalid email before persistence", async () => {
    expect((await send("{")).status).toBe(400);
    expect((await send(JSON.stringify({ ...fields, email: "invalid" }))).status).toBe(400);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
  it("reports a failed save, then accepts the same enquiry on retry", async () => {
    mocks.transaction.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ id: "test-lead" });
    expect((await send(JSON.stringify(fields))).status).toBe(500);
    expect((await send(JSON.stringify(fields))).status).toBe(201);
    expect(mocks.after).toHaveBeenCalledTimes(1);
  });
  it("locks and checks for a saved lead before inserting and notifying", async () => {
    const existing = vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: "saved" }]);
    const returning = vi.fn().mockResolvedValue([{ id: "saved" }]);
    const tx = {
      execute: vi.fn(),
      select: () => ({ from: () => ({ where: () => ({ limit: existing }) }) }),
      insert: vi.fn(() => ({ values: () => ({ returning }) })),
    };
    mocks.transaction.mockImplementation(work => work(tx));
    expect((await send(JSON.stringify(fields))).status).toBe(201);
    expect((await send(JSON.stringify(fields))).status).toBe(200);
    expect(tx.execute).toHaveBeenCalledTimes(2);
    expect(tx.insert).toHaveBeenCalledTimes(1);
    expect(mocks.after).toHaveBeenCalledTimes(1);
  });
  it("preserves native form confirmation for an existing enquiry", async () => {
    mocks.transaction.mockResolvedValue(null);
    const response = await send(new URLSearchParams(fields).toString(), "application/x-www-form-urlencoded");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toContain("/contact?submitted=true");
    expect(mocks.after).not.toHaveBeenCalled();
  });
  it("reports a retryable fast submission and requires a token when configured", async () => {
    expect((await send(JSON.stringify({ ...fields, formLoadedAt: Date.now() }))).status).toBe(429);
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-only");
    expect((await send(JSON.stringify(fields))).status).toBe(400);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
});

it("denies anonymous admin sessions before reading protected data", async () => {
  mocks.session.mockResolvedValue(null);
  const result = await requireAdminSession();
  expect(result.response?.status).toBe(401);
});
