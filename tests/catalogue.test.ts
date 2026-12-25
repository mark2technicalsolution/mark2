import { describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { getServiceBySlug, getServicesData } from "@/lib/db-helpers";

const result = vi.hoisted(() => vi.fn());
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/db", () => {
  const query = { select: () => query, from: () => query, where: () => query, limit: result, orderBy: result };
  return { db: query, withLegacyId: (row: unknown) => row, withLegacyIds: (rows: unknown) => rows };
});

describe("catalogue availability", () => {
  it("keeps genuine empty results distinct from outages", async () => {
    result.mockResolvedValue([]);
    expect(await getServiceBySlug("missing")).toBeNull();
    expect(await getServicesData(true)).toEqual([]);
    expect((await sitemap()).length).toBeGreaterThan(0);
    result.mockRejectedValue(new Error("offline"));
    await expect(getServiceBySlug("missing")).rejects.toThrow("unavailable");
    await expect(getServicesData(true)).rejects.toThrow("unavailable");
    await expect(sitemap()).rejects.toThrow("unavailable");
  });
});
