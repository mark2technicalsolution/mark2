# MARK2 (`mark2.in`)

Marketing site, product showcase, and admin CMS for **MARK2**.

## Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, GSAP, Framer Motion, Lenis, Three.js (`@react-three/fiber` / `drei`)
- **Database & Auth:** PostgreSQL + Drizzle ORM (`pg`), `jose` JWT sessions, `bcryptjs`
- **Media:** Cloudinary (with local `/public/uploads` dev fallback)

## Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and configure:

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical URL for metadata, sitemaps, and OG images |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Admin session signing secret (min 32 chars) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Prod | Media uploads (or `CLOUDINARY_URL`) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | No | Distributed rate limiting (falls back to PostgreSQL) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_NOTIFICATION_EMAIL` | No | Contact form email notifications |
| `TURNSTILE_SECRET_KEY`, `TRUSTED_PROXY` | No | Bot protection and proxy IP trust |

## Scripts

```bash
npm run dev          # Start local dev server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type check
npm test             # Run Vitest unit tests
npm run db:generate  # Generate Drizzle SQL migrations
npm run db:push      # Push schema directly to PostgreSQL
npm run db:migrate   # Run Drizzle migrations
npm run seed:jobs    # Seed sample careers/jobs
npx tsx scripts/seed-services.ts  # Seed the 8 core service pages (run after DB is ready)
```

## Dynamic Admin CMS (`/admin/settings`)

Everything in the public chrome and contact flow is editable from **Admin → Settings → Header, Footer & Contact**:
- Navbar logo/brand, CTA text & URL, and navigation links
- Footer wordmark, availability badge toggle & text, marquee phrases, quick links, copyright, and **Powered by** button (toggle, label, name, URL)
- Contact section badge, headline/accent, subtitle, form copy, Project Type options, and Budget Range options
- Floating WhatsApp lead button (toggle, country-coded number, pre-filled message)

## Manual Launch Checklist

1. **PostgreSQL & schema:** Ensure PostgreSQL is running and `DATABASE_URL` is valid; verify `GET /api/health` returns `200 {"db":"connected"}`, then run `npm run db:push` and optionally `npx tsx scripts/seed-services.ts`.
2. **Secrets:** Rotate and store strong values for `JWT_SECRET`, `DATABASE_URL`, Cloudinary, Resend, and optional `TURNSTILE_SECRET_KEY` / Upstash Redis in your hosting provider's environment settings (never commit `.env.local`).
3. **DNS & HTTPS:** Point `mark2.in` and `www.mark2.in` with valid TLS (`mark2.in` redirects to `https://www.mark2.in`).
4. **Google Search Console:** Verify the domain, submit `https://www.mark2.in/sitemap.xml`, and inspect Core Web Vitals once live.
5. **Google Business Profile:** Claim/update the profile with your real address, phone, service categories, and website URL.
6. **Lighthouse baseline:** Run mobile & desktop Lighthouse audits against a production build backed by a live database (see `AUDIT.md` for baseline findings and remaining items).

## Creating the First Admin User

```bash
ADMIN_EMAIL=admin@mark2.in ADMIN_PASSWORD=<strong-password> npx tsx scripts/create-admin.ts
```

## Deployment

### Docker (Standalone Container)

```bash
docker compose up -d --build
```

To attach to an external `erp-network` alongside `deploy-project`:

```bash
docker compose -f docker-compose.yml -f docker-compose.server.yml up -d --build
```

### Vercel / Node

Deploy on Vercel (or any Node `>=20.9` host). Ensure `DATABASE_URL`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, and Cloudinary credentials are configured in the environment before building.

## Current verification

The security update passes lint, TypeScript, the production build and 26 tests. Dependency audit reports zero vulnerabilities. PostgreSQL was unavailable during local verification, so authenticated CRUD, lead persistence and external integration delivery remain pending.

Configure TRUSTED_PROXY only for the proxy that controls incoming address headers. With no trusted proxy, requests share an unknown-address rate-limit bucket. The admin login URL remains /admin/login. See SECURITY.md for verified behavior and remaining checks.


## Service content and search intent

The eight service drafts in lib/service-content.ts render through the existing service detail template. Database records override drafts by slug, including inactive records. Database outages use the draft content. The sitemap includes these stable service URLs during an outage and omits unavailable database-only records for that response.

| Page | Primary search intent |
| --- | --- |
| / | Software development agency India |
| /services | Software and infrastructure services India |
| /services/erp-software-development | Custom ERP development India |
| /services/web-development | Website development company India |
| /services/mobile-app-development | Mobile app development India |
| /services/custom-software-development | Custom business software India |
| /services/server-management | Server management services India |
| /services/cloud-deployment | Cloud deployment services India |
| /services/ci-cd-pipelines | CI/CD consulting India |
| /services/devops-consulting | DevOps consulting India |
| /products | Business software products |
| /portfolio | Software development case studies |
| /clients | MARK2 client partnerships |
| /about | About MARK2 |
| /team | MARK2 engineering team |
| /blog | Software engineering guides |
| /careers | Software engineering careers |
| /pricing | Software development project pricing |
| /contact | Contact MARK2 for a project |
| /privacy and /terms | MARK2 policy and contract information |

TODO — Confirm the real business address, service area and local city before adding city-specific keywords or LocalBusiness markup. Verify existing database content and case-study claims before publication. Submit the canonical sitemap in Google Search Console after deployment.
