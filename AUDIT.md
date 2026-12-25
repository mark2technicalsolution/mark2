# MARK2 Phase 1 audit

## Decision

Fix the database error handling and verify the eight service URLs against a populated database before treating a build as ready for indexing. The local production build returned HTTP 200 for the services index, HTTP 404 for the ERP service and zero service detail URLs in its sitemap. The database refused connections. Production data and the public domain were outside this measurement.

The branch is `audit/phase-one-baseline`. This review covers the working tree, including pre-existing edits in the contact form, FAQ, sitemap, settings, lockfile and other files. The original audit is retained below as a historical record. Use this section for current results.

## Verification

| Check | Current result |
| --- | --- |
| Install | npm install using the existing lockfile, with lifecycle scripts disabled, reported up to date. Existing node_modules was present. |
| Lint and TypeScript | Both project scripts exited 0. |
| Vitest | 15/15 passed. Vite warned about ESM syntax in the CommonJS-loaded config at `vitest.config.ts:1`. |
| Production build | Next 16.5.3 generated 64/64 static pages. First attempt failed fetching the Google fonts used at `app/layout.tsx:2`. Retry with network access exited 0 and logged database connection failures. |
| npm audit | Four moderate package entries, zero high or critical. One esbuild advisory propagates through the drizzle-kit development dependency. npm proposes a breaking downgrade. [Advisory](https://github.com/advisories/GHSA-67mh-4wv8-2f99) |
| Production HTTP smoke tests | Home, contact, services index, robots and sitemap returned 200. Each tested HTML index/contact page had one H1. Missing path returned 404. Anonymous admin redirected to login (307), anonymous messages API returned 401. Health returned 503. |
| Secret checks | Inspected 1,114 text blobs across 56 reachable Git commits for matches to the configured DB credential and signing secret, common provider credential patterns and private-key headers. No matches. Sensitive filename search found only .env.example in reachable history. Local credentials reside in .env.local. Unknown formats, expired credentials and unreachable objects remain outside that check. |

### Lighthouse baseline

Lighthouse 13.5.0, local production homepage, one navigation per profile with the database offline. Both JSON reports completed with no runtime error. Chrome's temporary-profile cleanup subsequently reported a Windows file-permission error. Rerun with populated content under the same profiles before comparing fixes.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 34 | 95 | 96 | 100 | 8.28 s | 0.301 | 940 ms |
| Desktop | 91 | 95 | 96 | 100 | 1.81 s | 0.003 | 0 ms |

Lighthouse attributed 0.300 of mobile layout shift to movement of the footer. The triggering change above it still needs tracing. Contrast and heading order failed on both profiles. Field INP, production search visibility and WCAG 2.2 AA conformance remain unverified. [INP measurement](https://web.dev/articles/inp)

## Current findings

Effort estimates are for an initial implementation and check.

| Severity | Issue and evidence | Impact | Proposed fix | Effort |
| --- | --- | --- | --- | --- |
| High | Database exceptions become empty lists or missing records at `lib/db-helpers.ts:36` and `lib/db-helpers.ts:263`. The detail template calls notFound at `app/(site)/services/[slug]/page.tsx:141`. | An outage can generate an apparently successful build with missing pages and an incomplete sitemap. | Distinguish unavailable data from empty results. Preserve valid cached content or signal transient failure. Recheck status, content and sitemap with the configured DB online. | 1 day |
| High | When Turnstile is configured, the contact API requires a token at `app/api/contact/route.ts:163`. The form sends its fields and timestamp at `components/sections/ContactSection.tsx:157` without acquiring a token. CSP blocks frames at `proxy.ts:183`. | Enabling CAPTCHA prevents genuine website enquiries. | Implement the widget, scoped CSP permissions and server verification together. Exercise configured and optional modes with test credentials. | 0.5–1 day |
| High | Public machine-readable copy asserts a quantified case-study outcome at `public/llms-full.txt:87` and an uptime guarantee at `public/llms.txt:42`. Supporting evidence was unavailable. | Search tools and prospective clients can repeat an unverified business claim. | Obtain owner-approved sources for each claim, then publish verified wording. Use TODOs in editorial material until confirmed. | 1–2 h plus owner review |
| High | Mobile misses the requested LCP and CLS targets. The shared site layout mounts the preloader at `app/(site)/layout.tsx:25` and the hero renders a dynamically imported scene at `components/sections/HeroSection.tsx:140`. | Visitors wait over eight seconds for the largest element in this run and the page shifts during loading. | Profile the LCP element, footer displacement and unused chunks. Reserve space and defer expensive visual effects as supported by a repeat trace. | 1–2 days |
| Medium | The public career handlers query jobs at `app/api/careers/route.ts:7` and `app/api/careers/[slug]/route.ts:7` without a per-request limit. Health executes a DB query at `app/api/health/route.ts:10`. Careers list returns all matching rows. | Unbounded public reads consume DB capacity. | Apply the existing limiter, validate and cap search input, bound list results while preserving callers, and choose a health-check budget that accommodates monitoring. | 0.5–1 day |
| Medium | The admin layout reads the session at `app/admin/layout.tsx:23` and renders children at line 51. Proxy checks signed sessions at `proxy.ts:80`; API guards check current DB role and token version at `lib/auth-guard.ts:71`. | Page shells and the layout's unread-count query use weaker revocation checks than the APIs. Anonymous routing passed. | Gate private pages and layout reads with the active-user guard while keeping login accessible. Verify revoked, editor and admin sessions. | 0.5–1 day |
| Medium | Homepage maps client records to Organization.sponsor at `app/(site)/page.tsx:127`. | Structured data implies a sponsorship relationship for ordinary clients. | Omit the relationship unless the owner verifies sponsorship. | <1 h |
| Medium | Homepage report flags contact text contrast and skipped heading levels including footer h4 elements. See `components/sections/ContactSection.tsx:376` and `components/layout/Footer.tsx:101`. | Low-vision readers and heading navigation are affected. | Adjust the identified color pairs and semantic levels. Retest with keyboard, screen reader and responsive layouts. | 0.5 day |
| Medium | Four moderate npm audit entries trace to the development esbuild chain under drizzle-kit in `package.json:47`. | Exposure applies to esbuild's affected development server feature. | Validate a compatible patched toolchain in isolation. Request approval for any breaking version change. | 2–4 h |
| Medium | Current tests exercise helpers, schemas and signed tokens at `tests/security-and-validation.test.ts:177` and line 208. | These tests can pass when the real form contract or protected HTTP flow fails. | Add route and form tests with isolated dependencies covering success, rejection, limits, revocation and persistence failures. | 1 day |
| Low | Static sitemap timestamps are manually maintained at `app/sitemap.ts:18`; the root layout downloads fonts at build time at `app/layout.tsx:2`. | Timestamps can drift; offline builds failed during this audit. | Omit unverifiable dates or derive them from content; bundle licensed fonts locally if reproducible offline builds are required. | 1–3 h |

## System inventory and coverage

The architecture map in the historical section identifies public and admin routes, models and integrations. The current source inventory includes 234 tracked or nonignored working-tree files, including three PNG assets. Database table declarations run from `db/schema.ts:21` through line 644. There are 44 API route files. All 30 admin API files reference a server-side guard; the anonymous smoke test covered messages. Signed-in role tests require a usable database and authorized test accounts.

The eight service definitions already exist in `scripts/seed-services.ts:14` through line 327. The runtime template reads PostgreSQL; seed definitions alone do not publish pages. Existing lead functionality includes the contact form, optional Resend notifications, a settings-driven WhatsApp button, portfolio, blog and admin messages. Verify these flows before proposing an ERP demo funnel or conversion tracking. The untracked service seed was inspected only.

Runtime integration variables are listed in the architecture map below. Administrative bootstrap inputs also include ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME at `scripts/create-admin.ts:18`. Google Fonts is a build dependency, Cloudinary handles media, Upstash is optional for rate limits, Resend delivers notifications and Cloudflare Turnstile verifies CAPTCHA. The current .env.local contains only database, signing and public site URL configuration. The existing .env.example already documents optional integrations.

The previous FAQ JSON-LD issue, missing honeypot/timestamp, contact schema and two reduced-motion findings have corresponding changes in the supplied working tree. See `components/sections/FAQSection.tsx:83`, `components/sections/ContactSection.tsx:157`, `app/api/contact/route.ts:175`, `components/sections/TestimonialsSection.tsx:24` and `components/layout/FooterMarquee.tsx:22`. Live lead persistence, email delivery, real service content, authenticated CRUD, screen-reader behavior and the full 360–1920 px sweep remain open. Phase 2 requires owner approval.

---

## Historical audit supplied in the working tree

The following dated notes are preserved for comparison. Current results and priorities appear above.

# MARK2 (`kes-denge`) — Phase 1 Audit Report

**Date:** 2026-12-26  
**Scope:** Read-only full-stack, security, SEO, performance, and accessibility audit of `mark2/` (no application code modified).  
**Stack:** Next.js `16.5.3` (App Router, `output: "standalone"`), React `19.2.4`, TypeScript `5`, Tailwind CSS `4`, Drizzle ORM `0.45.4` + PostgreSQL (`pg`), Jose JWT, bcryptjs, Cloudinary, Zod `4.6.7`, GSAP, Framer Motion, Lenis, Three.js (`@react-three/fiber` / `drei`), Vitest `5.1.2`.

> **Environment notes:**
> - `git` is not available on `PATH` in this shell; please create a working branch (e.g. `git checkout -b audit/fixes-and-seo`) before Phase 2 edits.
> - PostgreSQL is not currently listening on `localhost:5432` (configured in `mark2/.env.local`), so live runtime DB queries fail and Lighthouse could not measure a DB-backed production server yet.
> - Secret values are intentionally omitted; only variable names and locations are reported.

---

## 1. Architecture Map

### Public Routes (`app/(site)/`)
- `/` (`page.tsx`), `/about`, `/services`, `/services/[slug]`, `/products`, `/products/[slug]`, `/portfolio`, `/portfolio/[slug]`, `/clients`, `/clients/[slug]`, `/team`, `/team/[slug]`, `/careers`, `/careers/[slug]`, `/blog`, `/blog/[slug]`, `/pricing`, `/contact`, `/privacy`, `/terms`
- Shared wrappers: `layout.tsx`, `loading.tsx`, `error.tsx`, root `app/not-found.tsx`

### Admin Routes (`app/admin/`)
- `/admin/login`, `/admin` (dashboard)
- CRUD screens: `blog`, `careers`, `clients`, `faq`, `legal`, `media`, `messages`, `portfolio`, `pricing`, `products`, `services`, `settings`, `team`, `testimonials`
- Metadata: `robots: { index: false, follow: false }` in `app/admin/layout.tsx:10-16` plus `X-Robots-Tag: noindex, nofollow` in `proxy.ts:159-161`

### API Routes (`app/api/`)
- **Public:** `GET /api/health`, `POST /api/contact`, `GET /api/services`, `GET /api/services/[slug]`, `GET /api/products`, `GET /api/products/[slug]`, `GET /api/portfolio`, `GET /api/portfolio/[slug]`, `GET /api/careers`, `GET /api/careers/[slug]`, `POST /api/careers/apply`
- **Auth:** `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/change-password`
- **Admin (all verified to call `requireRole` or `requireAdminSession`):** `blog`, `careers`, `careers/applications`, `clients`, `faq`, `legal`, `media`, `messages`, `portfolio`, `pricing`, `products`, `products/categories`, `services`, `settings`, `stats`, `team`, `testimonials`, `upload`

### Database Models (`db/schema.ts`, PostgreSQL / Drizzle)
`users`, `services`, `products`, `product_categories`, `portfolio_items`, `clients`, `testimonials`, `team_members`, `blog_posts`, `jobs`, `job_applications`, `pricing_tiers`, `faq_items`, `legal_documents`, `settings`, `messages`, `media`, `rate_limits`

### Auth & Middleware (`lib/auth.ts`, `lib/auth-guard.ts`, `proxy.ts`)
- HS256 JWT via `jose` with `iss: "mark2.in"`, `aud: "mark2-admin"`, `jti`, `tokenVersion`, 12h lifetime, sliding renewal.
- Cookie: `__Host-admin_session` in production (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`).
- CSRF protection in `proxy.ts:11-50` checking `Sec-Fetch-Site`, `Origin`, and `Referer` on mutating `/api/*` requests.
- Constant-time dummy bcrypt check + failure-only lockout (5 attempts / 15 min) + IP rate limit (20 / 15 min) in `app/api/auth/login/route.ts`.

### Environment Variables (names only — no values printed)
- `mark2/.env.local` defines: `NEXT_PUBLIC_APP_URL`, `DATABASE_URL`, `JWT_SECRET`
- Optional vars referenced in code: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_NOTIFICATION_EMAIL`, `TURNSTILE_SECRET_KEY`, `TRUSTED_PROXY`
- `NEXT_PUBLIC_` usage is clean: only `NEXT_PUBLIC_APP_URL` is used across SEO/sitemap/robots files.

### Baseline Checks Run
| Check | Result |
| --- | --- |
| `npm run lint` | Passed (0 errors, 0 warnings) |
| `npx tsc --noEmit` | Passed (0 errors) |
| `npm test` (Vitest) | Passed (13/13 tests in `tests/security-and-validation.test.ts`; Vite native `configLoader` warning on `vitest.config.ts`) |
| `npm audit` | 0 critical, 0 high, **4 moderate** (dev chain: `drizzle-kit` → `@esbuild-kit/*` → `esbuild`) |
| Admin API auth scan (`-LiteralPath`) | All `/api/admin/**` route files contain `requireRole` or `requireAdminSession` |
| Lighthouse (mobile/desktop) | Deferred — local PostgreSQL (`localhost:5432`) is offline and production build needs DB running for accurate full-page scores |

---

## 2. Issues & Findings

| ID | Severity | Area | File / Line | Issue & Impact | Recommended Fix | Effort |
| --- | --- | --- | --- | --- | --- | --- |
| **SEC-1** | **High** | Security (XSS) | `components/sections/FAQSection.tsx:78-95` | Uses raw `JSON.stringify(...)` inside `dangerouslySetInnerHTML` for `FAQPage` JSON-LD instead of `safeJsonLd()`. If an FAQ entry contains `</script>`, it can break out of the script tag (stored XSS). | Replace `JSON.stringify(...)` with `safeJsonLd(...)` from `lib/json-ld.tsx`. | S (5 min) |
| **SEC-2** | **High** | Security / Anti-spam | `components/sections/ContactSection.tsx:222` & `app/api/contact/route.ts:141-169` | Backend supports honeypot, `formLoadedAt` time-trap, and Turnstile CAPTCHA, but the frontend contact form does **not** send `honeypot`, `formLoadedAt`, or a Turnstile token. Automated bots bypass time-trap & honeypot checks. | Add hidden honeypot input + `formLoadedAt` timestamp state in `ContactSection.tsx` (and optional Turnstile widget when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is configured). | S (30 min) |
| **BUG-1** | **High** | Runtime / Reliability | `lib/db-helpers.ts` & `mark2/.env.local` | PostgreSQL is not running at `localhost:5432`, causing every server page render to throw failed query errors across 9+ tables (showing the red `23 Issues` overlay in dev) and rendering empty sections. | Start local PostgreSQL / verify `DATABASE_URL`, run `db:push` with approval, and confirm `GET /api/health` returns `200 {"db":"connected"}`. | S (user env) |
| **SEC-3** | **Medium** | Security (CSP) | `proxy.ts:165-171` | Public pages allow `script-src 'self' 'unsafe-inline'` in production (admin pages properly use nonces). Weakens XSS defense-in-depth on public routes. | Evaluate nonce-based CSP for dynamic public pages or hash inline scripts, keeping ISR caching trade-offs explicit. | M (2 hr) |
| **SEC-4** | **Medium** | Security (Validation) | `app/api/contact/route.ts:171-220` | Contact API uses manual `isNonEmptyString` / `sanitizeText` checks rather than a shared Zod schema (unlike `settingsUpdateSchema`). | Add a strict `contactSubmissionSchema` in `lib/schemas.ts` and validate both JSON and form-encoded payloads. | S (30 min) |
| **DEP-1** | **Medium** | Dependencies | `package.json` (`drizzle-kit` `0.31.11`) | `npm audit` reports 4 **moderate** CVEs in dev-only `drizzle-kit` → `@esbuild-kit/esm-loader` → `esbuild`. | Upgrade `drizzle-kit` once a non-vulnerable release removes `@esbuild-kit`, or verify with user before major bump. | S (15 min) |
| **PERF-1** | **Medium** | Performance | `components/sections/HeroSection.tsx`, `app/(site)/layout.tsx`, `package.json` | Site ships **Three.js** (`three`, `@react-three/fiber`, `@react-three/drei`) + **GSAP** + **Framer Motion** + **Lenis** together. Heavy client JS bundle risks LCP/INP/TBT targets. | Profile bundle with `@next/bundle-analyzer`, lazy-load / gate 3D `Scene` on high-end desktop & non-reduced-motion, and consolidate redundant animation libs where possible. | L (4–8 hr) |
| **A11Y-1** | **Medium** | Accessibility | `components/sections/TestimonialsSection.tsx:22-62`, `components/layout/FooterMarquee.tsx:16-36` | Continuous GSAP infinite marquees (`repeat: -1`) do not check `window.matchMedia('(prefers-reduced-motion: reduce)')` in JS, so motion keeps running for reduced-motion users. | Skip or pause GSAP looping tweens when `prefers-reduced-motion: reduce` matches, and add pause/play toggle for WCAG 2.2 AA compliance. | S (30 min) |
| **SEO-1** | **Medium** | SEO / Content | `app/(site)/services/[slug]/page.tsx` & DB `services` | Prompt requires 8 separate original service pages: **ERP, Web, Mobile, Custom Software, Server Management, Cloud Deployment, CI/CD, DevOps**. Currently these rely solely on DB rows, so missing rows return 404. | Seed/author original content for all 8 services (with problem, solution, process, tech, visible FAQs, CTA, India/local keyword map) after user approval. | L (4–6 hr) |
| **SEO-2** | **Medium** | SEO | `app/sitemap.ts:16` | Hardcodes `STATIC_LAST_MODIFIED = new Date('2026-11-28T00:00:00.000Z')`. | Update static `lastModified` to real release date or derive from file/content metadata. | S (15 min) |
| **UX-1** | **Low** | UI / UX | `components/ui/CookieConsent.tsx:36` | Floating bottom-right cookie banner overlaps the Contact form submit button on laptop screens (visible in screenshot). | Make cookie banner compact full-width bottom bar or offset footer/contact bottom padding, and respect `prefers-reduced-motion`. | S (30 min) |
| **CFG-1** | **Low** | Hygiene | `next.config.ts:21-24` | `images.remotePatterns` still allows `placehold.co` placeholder image host. | Remove `placehold.co` once verified unused across DB records. | S (5 min) |
| **TEST-1** | **Low** | Tooling / Tests | `vitest.config.ts:1` | Only 1 test file (13 tests). Vitest prints ESM-in-CommonJS deprecation warning for `vitest.config.ts`. | Rename to `vitest.config.mts` and expand tests for contact API, auth login/lockout, and Zod schemas. | M (2 hr) |

---

## 3. Strengths Confirmed
- **Admin API authorization:** 100% of `/api/admin/**/route.ts` endpoints enforce `requireRole` or `requireAdminSession` server-side.
- **File uploads (`app/api/admin/upload/route.ts`):** Enforces auth, rate limiting (`failClosed`), MIME + extension allowlist, binary magic-byte checks, folder allowlist, excludes SVG (XSS/SSRF), and refuses local-disk fallback in production.
- **HTML sanitization (`lib/blog-sanitize.ts`):** Allowlist-based `sanitize-html` strips `<script>`, `<style>`, inline handlers, `javascript:`/`data:` URIs, and enforces `rel="noopener noreferrer"`.
- **Security headers (`proxy.ts`):** Sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `HSTS` (prod), `COOP`, `CORP`, `no-store` on admin/auth, and `X-Robots-Tag: noindex, nofollow` on `/admin` and `/api`.
- **Auth hardening (`lib/auth.ts`, `app/api/auth/login/route.ts`):** Uses `__Host-` prefix cookie in prod, `HttpOnly`, `Secure`, `SameSite=Lax`, HS256 issuer/audience validation, `tokenVersion` revocation, and constant-time dummy bcrypt check.

---

## 4. Proposed Next Steps (Awaiting Approval)
Please confirm to proceed with:
1. **Phase 2 & 3 quick fixes:** `SEC-1` (`safeJsonLd` in `FAQSection`), `SEC-2` (honeypot + `formLoadedAt` in `ContactSection`), `SEC-4` (Zod schema for `/api/contact`), `A11Y-1` (`prefers-reduced-motion` for GSAP marquees), `UX-1` (cookie banner overlap), `CFG-1` (`placehold.co` cleanup), and `TEST-1` (expand Vitest suite).
2. **Database & Phase 4 SEO:** Start PostgreSQL / confirm `DATABASE_URL`, approve seeding the **8 dedicated service pages** (ERP, Web, Mobile, Custom Software, Server Management, Cloud Deployment, CI/CD, DevOps), and capture baseline Lighthouse scores (mobile + desktop).
3. **Phase 5 Lead features:** Confirm which additions you want built (quote/enquiry email alert via Resend, floating WhatsApp button, ERP demo request flow, analytics conversion events).
