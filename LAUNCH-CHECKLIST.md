# Nexmool Launch Checklist (`LAUNCH-CHECKLIST.md`)

## 1. DNS & TLS
- [ ] Point `nexmool.com` (apex) and `www.nexmool.com` to the server / reverse proxy
- [ ] Keep `mark2.in` and `www.mark2.in` DNS pointed to the server for redirects
- [ ] Provision valid TLS certificates for all 4 hosts: `nexmool.com`, `www.nexmool.com`, `mark2.in`, `www.mark2.in`

## 2. Environment Variables
- [ ] `NEXT_PUBLIC_SITE_ENV=production` (enables indexing in `robots.ts` and `layout.tsx`)
- [ ] `ENABLE_DOMAIN_REDIRECTS=true` (only **after** DNS + TLS are verified for all 4 hosts)
- [ ] `NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CAREERS_EMAIL`, `NEXT_PUBLIC_BUSINESS_ADDRESS`
- [ ] Verified social URLs (`NEXT_PUBLIC_LINKEDIN_URL`, `NEXT_PUBLIC_GITHUB_URL`, `NEXT_PUBLIC_X_URL`, `NEXT_PUBLIC_INSTAGRAM_URL`)

## 3. Database Backup & Content Rebrand
- [ ] Take a full PostgreSQL backup (`pg_dump`) and verify restore
- [ ] Run dry run: `npx tsx scripts/rebrand-db.ts`
- [ ] Review every row printed by dry run
- [ ] Apply only after approval: `npx tsx scripts/rebrand-db.ts --apply` (saves `scripts/rebrand-rollback-*.json`)
- [ ] Remove any sample/unverified jobs from the `jobs` table

## 4. Verification After Deploy
- [ ] Test one-hop 308 redirects to `200` on `https://nexmool.com`:
  - `curl -sI https://mark2.in/`
  - `curl -sI https://www.mark2.in/`
  - `curl -sI https://www.nexmool.com/`
- [ ] Validate `https://nexmool.com/sitemap.xml` and `https://nexmool.com/robots.txt`
- [ ] Validate JSON-LD on Home, Service, BlogPosting, and FAQ pages (Rich Results Test / Schema Validator)
- [ ] Confirm `/admin` and non-production previews return `noindex, nofollow`
- [ ] Run mobile Lighthouse check (targets: LCP < 2.5s, INP < 200ms, CLS < 0.1)

## 5. Search Console, Analytics & Email
- [ ] Verify `https://nexmool.com` in Google Search Console
- [ ] Submit `https://nexmool.com/sitemap.xml`
- [ ] File Google Search Console **Change of Address** from `mark2.in` to `nexmool.com`
- [ ] Configure analytics property on `nexmool.com`
- [ ] Configure email DNS (MX, SPF, DKIM, DMARC) on `nexmool.com` and test contact form delivery

## 6. Rollback Plan
- [ ] Set `ENABLE_DOMAIN_REDIRECTS=false` and redeploy/restart to disable host redirects immediately
- [ ] Restore DB content if needed: `npx tsx scripts/rebrand-db.ts --rollback scripts/rebrand-rollback-<timestamp>.json`
- [ ] Revert branch merge on `main` if application rollback is required
