# Nexmool Rebrand & Technical Audit (`AUDIT.md`)

**Date:** 2026-12-29  
**Branch:** `rebrand/nexmool` (branched from `ec42051`)  
**Phase:** Phase 1 — Audit (read-only on source files)

---

## Baseline Check Results

| Check | Status | Details |
| --- | --- | --- |
| `npm run typecheck` | **FAIL** | 26 stale route errors in `.next/types/validator.ts` (from 14 deleted `app/(site)/**` files) + 1 TS error in `app/admin/settings/page.tsx:215` (`Type 'string' is not assignable to type '"Nexmool"'`). |
| `npm run lint` | **FAIL** | 25 errors, 0 warnings (`unused-imports/no-unused-imports` and `unused-imports/no-unused-vars`). |
| `npm test` | **PASS** | 13/13 tests passed in `tests/security-and-validation.test.ts` (non-blocking Vite ESM config warning). |
| `npm run build` | **FAIL** | Turbopack compilation succeeded in 2.9s, then failed TypeScript check at `app/admin/settings/page.tsx:215`. |
| `npm audit --omit=dev` | **PASS** | `found 0 vulnerabilities`. |

---

## Working-Tree Warning (Must Resolve Before Phase 2/3)

Before this audit started, the working tree already contained **uncommitted partial rebrand changes**:
- **14 deleted public page files** under `app/(site)/`:
  `page.tsx`, `loading.tsx`, `about/page.tsx`, `blog/page.tsx`, `careers/page.tsx`, `clients/page.tsx`, `contact/page.tsx`, `portfolio/page.tsx`, `pricing/page.tsx`, `privacy/page.tsx`, `products/page.tsx`, `services/page.tsx`, `team/page.tsx`, `terms/page.tsx`.
- **72 modified files** (ignoring CRLF) including `lib/seo/config.ts`, `lib/db-helpers.ts`, `app/(site)/layout.tsx`, `app/(site)/template.tsx`, `components/ui/Preloader.tsx`, `components/sections/HeroSection.tsx`, `components/sections/FAQSection.tsx`, `app/admin/page.tsx`, `app/admin/settings/page.tsx`, `app/robots.ts`, `app/sitemap.ts`.

---

## Status of the 10 Known Findings

| # | Finding | Current Status in Working Tree | Severity | Notes |
| --- | --- | --- | --- | --- |
| 1 | `app/(site)/layout.tsx` `force-dynamic` | **Partially addressed** | P1 | `dynamic = "force-dynamic"` is removed from `app/(site)/layout.tsx`, and `lib/db-helpers.ts` now throws on DB errors instead of returning fallbacks. However, `app/sitemap.ts:14` still has `export const dynamic = "force-dynamic"`, and public pages under `app/(site)/` are currently deleted. |
| 2 | `components/ui/Preloader.tsx` bot/Lighthouse UA hiding | **Addressed** | P1 | Component now returns `null` (content visible immediately for all users and crawlers). |
| 3 | `app/(site)/template.tsx` & Hero animating from hidden | **Addressed** | P1 | `template.tsx` is a passthrough `<>{children}</>`. `HeroSection.tsx` renders badge, `<h1>`, copy, and CTAs visible in server HTML; 3D `<Scene />` is deferred until pointer/key interaction. |
| 4 | Home JSON-LD (`app/(site)/page.tsx`) | **Blocked (deleted)** | P1 | `app/(site)/page.tsx` is deleted in the working tree and must be restored before auditing/updating its JSON-LD to `Organization` + `WebSite`. |
| 5 | `components/sections/FAQSection.tsx` raw `JSON.stringify` | **Addressed** | P2 | Now uses `safeJsonLd(...)` (`FAQSection.tsx:83`). Need to verify no restored page emits a duplicate `FAQPage` block. |
| 6 | `app/sitemap.ts` hardcoded `lastModified` / `new Date()` | **Addressed** | P2 | Static routes omit `lastModified`; DB routes use `updatedAt ?? createdAt ?? undefined`. Still has `export const dynamic = "force-dynamic"` (`app/sitemap.ts:14`) and throws on DB error. |
| 7 | Fallback data ("Mumbai, India", old socials, `hello@mark2.in`, Unsplash) | **Open (remaining)** | P1 | Still present in `db/schema.ts:344,346,504`, `drizzle/0000_lying_zzzax.sql:126,310,312`, `public/llms.txt:9-11,41`, `public/llms-full.txt:5,26,96,99`, `app/admin/portfolio/page.tsx:114`, `app/admin/products/page.tsx:148`, `next.config.ts:17`, `proxy.ts:180`, `scripts/seed-jobs.ts`. |
| 8 | `scripts/seed-jobs.ts` sample jobs | **Open** | P2 | Contains 513 lines of sample jobs (including `MARK2 TECHNICAL SOLUTION` and MongoDB references). Requires DB inspection & user confirmation of which openings are real. |
| 9 | `public/llms.txt` & `public/llms-full.txt` unverifiable claims | **Open** | P2 | Still branded `MARK2 Technologies` (`mark2.in`, `hello@mark2.in`, `Mumbai, India`, `MongoDB`, pricing, EduVeera/Bharat Bhoomi/Keshera metrics). 47 combined old-brand matches. |
| 10 | Admin dashboard says "MongoDB Atlas Cluster" | **Addressed** | P3 | `app/admin/page.tsx:141-143` now reads `Database Connected` / `PostgreSQL`. |

---

## Detailed Findings

### P0 — Build / Deployment Blockers

| ID | Issue | File:Line | Fix |
| --- | --- | --- | --- |
| P0-1 | 14 public page files deleted in working tree | `app/(site)/{page,loading,about/page,blog/page,careers/page,clients/page,contact/page,portfolio/page,pricing/page,privacy/page,products/page,services/page,team/page,terms/page}.tsx` | Confirm with user and restore from `HEAD` (`ec42051`), then cleanly apply rebrand/ISR/JSON-LD edits. |
| P0-2 | TypeScript build failure: literal type narrowing on `formData.siteName` | `app/admin/settings/page.tsx:215` (`SEO_CONFIG.siteName` is typed `as const` → `"Nexmool"`) | Type `siteName: SEO_CONFIG.siteName as string` (or type `formData` state explicitly). |
| P0-3 | 25 ESLint errors breaking lint gate | `app/(site)/careers/[slug]/page.tsx:4`, `app/(site)/portfolio/[slug]/page.tsx:5`, `app/(site)/team/[slug]/page.tsx:5`, `app/sitemap.ts:138`, `lib/db-helpers.ts` (21 unused `err` bindings) | Remove 3 unused imports and change `catch (err)` to `catch` where unused (or log errors safely). |

### P1 — Security & Access Control

| ID | Issue | File:Line | Fix |
| --- | --- | --- | --- |
| P1-1 | Role checks (`requireRole`) missing on most admin mutation endpoints (editors can mutate/delete most resources) | `app/api/admin/{blog,careers,clients,faq,legal,portfolio,pricing,products,services,team,testimonials}/**/route.ts`, `app/api/admin/messages/[id]/route.ts`, `app/api/admin/careers/applications/[id]/route.ts`, `app/api/admin/upload/route.ts` | Only `media`, `messages` (collection), and `settings` call `requireRole`. Review RBAC policy and enforce `requireRole("admin")` on destructive/sensitive operations (e.g., `DELETE`, legal edits, application deletions). |
| P1-2 | No Zod/input validation on several admin mutation handlers | `app/api/admin/careers/applications/[id]/route.ts`, `app/api/admin/messages/[id]/route.ts`, `app/api/admin/messages/route.ts` | Add strict Zod schemas matching `db/schema.ts` columns and allowlisted status transitions. |
| P1-3 | No rate limit on password change endpoint | `app/api/auth/change-password/route.ts:13` | Add `rateLimit` keyed by user/IP with `failClosed: true` to prevent brute-forcing `currentPassword` with a stolen session. |
| P1-4 | No rate limit on public careers listing endpoints | `app/api/careers/route.ts`, `app/api/careers/[slug]/route.ts` | Add rate limiting matching `/api/portfolio`, `/api/products`, and `/api/services`. |
| P1-5 | `proxy.ts` accepts legacy `admin_session` cookie in production | `proxy.ts:74-76`, `lib/auth.ts:75-77` | Confirm migration window; once admins re-authenticate, drop legacy `admin_session` fallback in production. |
| P1-6 | Upload endpoint defaults folder to `"mark"` and allows `"mark"` in allowlist | `app/api/admin/upload/route.ts:57,61-62` | Coordinate folder rename carefully (existing Cloudinary URLs remain valid) — add `"nexmool"` and keep `"mark"` only if needed for backwards compatibility. |
| P1-7 | Redirects still point `mark2.in` → `https://www.mark2.in` (wrong canonical & domain) | `next.config.ts:47-57` | Update to redirect `mark2.in`, `www.mark2.in`, and `www.nexmool.com` directly to `https://nexmool.com/:path*` (308/301, gated behind an env flag until DNS/TLS are live). |
| P1-8 | JWT issuer/audience hardcoded to `mark2.in` / `mark2-admin` | `lib/auth.ts:7-8` | Changing these will invalidate existing admin sessions — include in Phase 2 approval list before modifying. |

### P1 — Rebrand & Data Integrity

| ID | Issue | File:Line | Fix |
| --- | --- | --- | --- |
| P1-9 | 153 remaining `mark2` / `MARK` / `kes-denge` references across 27 files | Top offenders: `scripts/seed-jobs.ts` (29), `public/llms.txt` (27), `public/llms-full.txt` (20), `db/schema.ts` (11), `components/services/ServiceComparisonMatrix.tsx` (9), `drizzle/0000_*` (8+8), `app/admin/messages/page.tsx` (6) | Replace via `SEO_CONFIG` in Phase 2. Do **not** rewrite applied Drizzle migration `0000_lying_zzzax.sql` — add a new migration if changing DB column defaults. |
| P1-10 | DB schema defaults still contain `hello@mark2.in` and `Mumbai, India & Global Remote` | `db/schema.ts:344,346,504` | Add new Drizzle migration + idempotent dry-run DB rebrand script (after backup & approval). |
| P1-11 | `images.unsplash.com` & `placehold.co` still allowed in Next image config and CSP | `next.config.ts:17-24`, `proxy.ts:180` | Confirm whether any live DB rows reference these hosts before removing. |
| P1-12 | `MongoDB` still referenced in docs, admin defaults, `llms*.txt`, and seed jobs | `SECURITY.md:26`, `app/admin/portfolio/page.tsx:114`, `app/admin/products/page.tsx:148`, `public/llms.txt:11,41`, `public/llms-full.txt:26`, `scripts/seed-jobs.ts` | Update to PostgreSQL (or remove unverifiable claims). |

### P2 — Performance, Accessibility & SEO

| ID | Issue | File:Line | Fix |
| --- | --- | --- | --- |
| P2-1 | `app/sitemap.ts` throws generic error when DB is unreachable during build | `app/sitemap.ts:138-140`, `app/sitemap.ts:14` | Keep `force-dynamic` only if sitemap must be live per-request; ensure errors are logged cleanly without leaking internals. |
| P2-2 | `FAQSection.tsx` `aria-labelledby` points to missing button `id` | `components/sections/FAQSection.tsx:46,61` | Add `id={`faq-question-${itemId}`}` on the `<button>` so screen readers properly label each region. |
| P2-3 | `FAQSection.tsx` uses undefined CSS token `--text-heading-xs` and `--text-body-md` | `components/sections/FAQSection.tsx:50,67` | Replace with valid tokens from `app/globals.css` (`text-subheading` / `text-[var(--text-body)]`). |
| P2-4 | `HeroSection.tsx` splits headline on first `.` which breaks headlines with multiple periods or none | `components/sections/HeroSection.tsx:92-99` | Handle cleanly so trailing period isn't dropped or duplicated. |
| P2-5 | `public/llms.txt` and `public/llms-full.txt` contain unverified pricing, HQ, and client metrics | `public/llms.txt`, `public/llms-full.txt` | Verify against DB/owner or strip unverifiable claims during Phase 2; track unknowns in `TODO.md`. |
| P2-6 | `package.json` name is still `kes-denge`; Docker/compose/CI names may still reference `mark2` | `package.json:2`, `Dockerfile`, `docker-compose.yml`, `docker-compose.server.yml`, `.github/workflows/ci.yml` | List live-deploy-affecting names (container, deploy path, cookie, JWT iss/aud) and ask user before renaming. |

### P3 — Hygiene & Minor Issues

| ID | Issue | File:Line | Fix |
| --- | --- | --- | --- |
| P3-1 | Vitest ESM warning for `vitest.config.ts` | `vitest.config.ts:1` | Optional: rename to `vitest.config.mjs` or ignore (non-blocking). |
| P3-2 | `app/robots.ts` gates indexing behind `NEXT_PUBLIC_SITE_ENV === "production"` | `lib/seo/config.ts:27`, `app/robots.ts:4` | Ensure `NEXT_PUBLIC_SITE_ENV=production` is set on the live server before launch (add to `LAUNCH-CHECKLIST.md`). |
| P3-3 | Next.js warns about parent `package-lock.json` in `C:\Users\Aditya` | `next.config.ts` | Non-blocking local warning; ignore unless needed. |

---

## Summary of API Route Security Audit

All **44** API route files under `app/api/` were inspected:
- **Admin routes (30 files):** All 30 check auth (`requireAdminSession` or `requireRole`). Only `media`, `messages` (collection), and `settings` enforce `requireRole`. Only `upload` has rate limiting. `messages/[id]` and `careers/applications/[id]` lack Zod validation.
- **Auth routes (3 files):** `login` has IP rate limit + failure lockout + bcrypt cost 12 + dummy hash timing protection + body size limit. `change-password` has session check + body size limit + `tokenVersion` bump, but **no rate limit**. `logout` clears cookies.
- **Public routes (11 files):** `contact`, `careers/apply`, `portfolio`, `products`, `services` have rate limiting and validation. `careers` and `careers/[slug]` lack rate limiting. `health` is read-only.

---

## Next Step (Awaiting User Approval)

Before starting **Phase 2 (Rebrand)** and **Phase 3 (Fixes)**, please confirm:
1. Should I restore the **14 deleted `app/(site)/` page files** from `HEAD` (`ec42051`)?
2. Which **live-deploy-affecting identifiers** should stay unchanged for now (Docker container name, deploy path, `lib/auth.ts` JWT issuer/audience, session cookie name, Cloudinary `"mark"` folder)?
3. Do you want to keep or remove any **unverified values** in `llms*.txt`, `seed-jobs.ts`, and `db/schema.ts` defaults?
