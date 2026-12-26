import { expect, it } from "vitest";
import { serviceContent } from "@/lib/service-content";

it("provides eight distinct service pages with metadata and visible FAQ content", () => {
  expect(new Set(serviceContent.map(s => s.slug)).size).toBe(8);
  expect(new Set(serviceContent.map(s => s.metaTitle)).size).toBe(8);
  for (const service of serviceContent) {
    expect(service.metaDescription.length).toBeGreaterThan(50);
    expect(service.problemsSolved.length).toBeGreaterThan(0);
    expect(service.process.length).toBeGreaterThan(0);
    expect(service.technologies.length).toBeGreaterThan(0);
    expect(service.faqs.every(faq => faq.question && faq.answer)).toBe(true);
  }
});
