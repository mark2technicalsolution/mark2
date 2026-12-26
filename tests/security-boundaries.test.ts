import { beforeEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { activeSession, requireRole } from "@/lib/auth-guard";
import { readJsonWithLimit } from "@/lib/api";
import { readContentBody } from "@/lib/content-input";
import { services } from "@/db/schema";
import { isAllowedFileType, extractClientIp } from "@/lib/validation";

const mocks = vi.hoisted(() => ({ query: vi.fn(), session: vi.fn() }));
vi.mock("@/lib/db", () => ({
  db: { select: () => ({ from: () => ({ where: () => ({ limit: mocks.query }) }) }) },
}));
vi.mock("@/lib/auth", () => ({ getSession: mocks.session }));
const session = { userId: "test", email: "test@example.invalid", role: "admin", tokenVersion: 1 };
beforeEach(() => { vi.resetAllMocks(); });

it("rejects revoked and unknown roles and applies a changed role immediately", async () => {
  mocks.query.mockResolvedValueOnce([{ role: "admin", tokenVersion: 2 }]);
  expect(await activeSession(session)).toBeNull();
  mocks.query.mockResolvedValueOnce([{ role: "customer", tokenVersion: 1 }]);
  expect(await activeSession(session)).toBeNull();
  mocks.session.mockResolvedValue(session);
  mocks.query.mockResolvedValueOnce([{ role: "editor", tokenVersion: 1 }]);
  expect((await requireRole("admin")).response?.status).toBe(403);
});

it("bounds chunked input and rejects non-object JSON", async () => {
  const req = (body: string) => new NextRequest("http://localhost/api/test", { method: "POST", body });
  const oversized = await readJsonWithLimit(req('{"x":"abcdef"}'), 8);
  expect(oversized.ok).toBe(false);
  if (!oversized.ok) expect(oversized.response.status).toBe(413);
  expect((await readJsonWithLimit(req("null"))).ok).toBe(false);
});

it("validates partial content updates, array shapes and unsafe URLs", async () => {
  const read = (body: unknown) => readContentBody(new NextRequest("http://localhost/api/admin/services", {
    method: "PUT", body: JSON.stringify(body),
  }), services);
  expect((await read({ isActive: false })).ok).toBe(true);
  expect((await read({ isActive: "false" })).ok).toBe(false);
  expect((await read({ faqs: [null] })).ok).toBe(false);
  expect((await read({ featuredImage: "javascript:alert(1)" })).ok).toBe(false);
});

it("rejects mismatched upload types and untrusted address headers", () => {
  expect(isAllowedFileType("application/pdf", "image.png").valid).toBe(false);
  vi.stubEnv("TRUSTED_PROXY", "false");
  const req = new NextRequest("http://localhost", { headers: { "x-real-ip": "1.2.3.4" } });
  expect(extractClientIp(req)).toBe("unknown");
  vi.unstubAllEnvs();
});
