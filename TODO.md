# Nexmool Rebrand — Open Items & Approvals (`TODO.md`)

## 1. Brand Assets Required from Owner
- [ ] Primary Nexmool logo (SVG + PNG, light/dark variants)
- [ ] Favicon (`app/icon.png` and `favicon.ico` if used)
- [ ] Apple touch icon (`app/apple-icon.png`)
- [ ] Custom OG / Twitter image (`1200x630`) or confirm dynamic `opengraph-image.tsx` / `twitter-image.tsx`

## 2. Unconfirmed Business Details (`lib/seo/config.ts`)
- [ ] `NEXT_PUBLIC_LEGAL_NAME` (official registered entity name)
- [ ] `NEXT_PUBLIC_CONTACT_EMAIL` (replace old `hello@mark2.in`)
- [ ] `NEXT_PUBLIC_CAREERS_EMAIL`
- [ ] `NEXT_PUBLIC_BUSINESS_ADDRESS` (required before adding `LocalBusiness` JSON-LD)
- [ ] `NEXT_PUBLIC_LINKEDIN_URL`, `NEXT_PUBLIC_GITHUB_URL`, `NEXT_PUBLIC_X_URL`, `NEXT_PUBLIC_INSTAGRAM_URL`

## 3. Live-Deploy-Affecting Names (DO NOT Rename Without Approval)
- [ ] `package.json` name (`kes-denge`)
- [ ] `Dockerfile`, `docker-compose.yml`, `docker-compose.server.yml` container/image/network names
- [ ] CI/CD deploy path in `.github/workflows/ci.yml`
- [ ] `lib/auth.ts` JWT issuer (`mark2.in`) and audience (`mark2-admin`) — changing logs out all active admins
- [ ] Legacy session cookie fallback (`admin_session`) in `proxy.ts` and `lib/auth.ts`
- [ ] Cloudinary upload folder allowlist (`"mark"`) in `app/api/admin/upload/route.ts`

## 4. Database Content Requiring Owner Review (No Writes Done Yet)
- [ ] Inspect live `jobs` table vs. `scripts/seed-jobs.ts` and confirm which openings are real (remove sample/unverified `JobPosting` entries)
- [ ] Run `npx tsx scripts/rebrand-db.ts` (dry run) against a DB backup copy first, review affected rows in `settings`, `legal_documents`, `blog_posts`, and `faq_items`
- [ ] Confirm whether `images.unsplash.com` or `placehold.co` URLs exist in any live DB rows before removing from `next.config.ts` and `proxy.ts`
- [ ] Verify real pricing tiers, product metrics, and client/case-study claims before adding them back to `public/llms.txt` and `public/llms-full.txt`
- [ ] Add a new Drizzle migration (do NOT edit `drizzle/0000_lying_zzzax.sql`) once `db/schema.ts` default email/address values are confirmed
