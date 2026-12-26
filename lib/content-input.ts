import { getTableColumns, type Table } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { readJsonWithLimit } from "./api";
import { isSafeUrl } from "./schemas";

const linkField = /(?:url|href|website|featuredImage|coverImage|images|avatar|linkedin|github|twitter|instagram)$/i;

function validContent(value: unknown, key = "", depth = 0): boolean {
  if (depth > 24 || key === "__proto__" || key === "constructor" || key === "prototype") return false;
  if (Array.isArray(value)) return value.length <= 2000 && value.every(item => validContent(item, key, depth + 1));
  if (value && typeof value === "object") {
    return Object.entries(value).every(([name, item]) => validContent(item, name, depth + 1));
  }
  if (typeof value !== "string" || !linkField.test(key)) return true;
  return isSafeUrl(value) || (key.toLowerCase().endsWith("href") && /^#[\w-]+$/.test(value));
}

const textList = z.array(z.string()).max(2000);
const stringLists = new Set([
  "targetAudience", "deliverables", "relatedServiceSlugs", "keywords", "integrations",
  "targetIndustries", "deploymentOptions", "securityCompliance", "images", "tags",
  "challenges", "solutions", "results", "servicesProvided", "keyAchievements",
  "responsibilities", "requirements", "niceToHave", "skills",
]);
const jsonFields: Record<string, z.ZodType> = {
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).max(500),
  problemsSolved: z.array(z.object({ problem: z.string(), solution: z.string() })).max(500),
};

// Editors send partial updates and some legacy display fields. Each route still
// selects its writable columns. Validate values before passing them to that route.
export async function readContentBody(req: NextRequest, table: Table) {
  const input = await readJsonWithLimit<Record<string, any>>(req, 512 * 1024);
  if (!input.ok) return input;
  const shape: Record<string, z.ZodType> = {};
  for (const [name, column] of Object.entries(getTableColumns(table))) {
    let field: z.ZodType;
    switch (column.dataType) {
      case "string": field = z.string().max(120_000); break;
      case "number": field = z.union([z.int(), z.string().regex(/^-?\d+$/).transform(Number).pipe(z.int())]); break;
      case "boolean": field = z.boolean(); break;
      case "date": field = z.string().refine(v => v === "" || Number.isFinite(Date.parse(v))); break;
      case "json":
        field = jsonFields[name] ?? (stringLists.has(name) ? textList :
          Array.isArray(column.default) ? z.array(z.union([z.string(), z.record(z.string(), z.unknown())])).max(2000)
          : z.record(z.string(), z.unknown()));
        if (!column.notNull && !column.default) field = z.union([field, z.array(z.unknown())]);
        break;
      default: field = z.unknown();
    }
    shape[name] = column.notNull ? field.optional() : field.nullish();
  }
  const parsed = z.looseObject(shape).safeParse(input.data);
  if (!parsed.success || !validContent(input.data)) {
    return { ok: false as const, response: NextResponse.json({ error: "Invalid content fields" }, { status: 400 }) };
  }
  return { ok: true as const, data: parsed.data as Record<string, any> };
}
