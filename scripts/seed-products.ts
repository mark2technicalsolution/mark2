/**
 * scripts/seed-products.ts — Idempotent products seed script for Nexmool
 *
 * Seeds 4 core product offerings (zero invented stats, pricing, or fake client claims):
 *   1. Nexmool ERP                              — nexmool-erp (live at https://nexmool.com/erp/)
 *   2. Custom E-Commerce Website                — custom-ecommerce-website
 *   3. Portfolio Website Platform               — portfolio-website-platform
 *   4. Cafe & Restaurant Menu & Table Booking   — cafe-restaurant-menu-table-booking
 *
 * Usage:
 *   npx tsx scripts/seed-products.ts           # dry run (preview only)
 *   npx tsx scripts/seed-products.ts --apply   # insert missing products
 */
import { existsSync } from "fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

import { db, getPool } from "../lib/db";
import { products } from "../db/schema";

const SEED_PRODUCTS = [
  {
    name: "Nexmool ERP",
    slug: "nexmool-erp",
    tagline:
      "Complete multi-tenant cloud ERP for CRM, sales, inventory, manufacturing, GST accounting & automation.",
    description:
      "Unified multi-tenant ERP suite covering Sales & CRM, Procurement, Multi-Warehouse Inventory, Manufacturing, Double-Entry Accounting & GST, Visual Workflow Automation, Team Chat, and Enterprise SSO.",
    fullDescription:
      "Nexmool ERP replaces fragmented spreadsheets and disconnected apps with one cohesive multi-tenant cloud workspace. Each organization operates in its own isolated environment with role-based permissions, light/dark modes, and theme presets—connecting sales pipelines, purchasing, multi-warehouse stock, production runs, GST-compliant double-entry accounting, workflow automation, internal team chat, and centralized SSO.",
    category: "ERP",
    heroBadge: "FLAGSHIP ERP SUITE",
    features: [
      { title: "Multi-Tenant Organizations", description: "Isolated workspaces for branches, brands, or multiple legal entities." },
      { title: "Sales & CRM Pipeline", description: "Track leads, quotations, customer records, and sales orders in one flow." },
      { title: "Multi-Warehouse Inventory", description: "Location-level stock tracking across receipts, transfers, and dispatches." },
      { title: "Double-Entry Accounting & GST", description: "Balanced debit/credit ledgers connected directly to billing and compliance." },
      { title: "Visual Workflow Automation", description: "Replace manual chasing with consistent approval and alert flows." },
      { title: "Team Chat & Enterprise SSO", description: "Built-in internal messaging and centralized single sign-on access." },
    ],
    modules: [
      { name: "Sales & CRM", description: "Lead tracking, customer management, quotes, and order conversion.", icon: "Users" },
      { name: "Procurement", description: "Vendor directories, purchase orders, approvals, and goods receipts.", icon: "ShoppingCart" },
      { name: "Multi-Warehouse Inventory", description: "Location-level stock control, transfers, and reorder visibility.", icon: "Boxes" },
      { name: "Manufacturing", description: "Raw material consumption, production tracking, and finished goods output.", icon: "Factory" },
      { name: "Double-Entry Accounting & GST", description: "Automated ledgers, receivables, payables, and GST billing workflows.", icon: "Calculator" },
      { name: "Visual Workflow Automation", description: "Configurable operational triggers, approvals, and notifications.", icon: "Workflow" },
      { name: "Team Chat", description: "Organization-scoped internal communication inside the ERP workspace.", icon: "MessageSquare" },
      { name: "Enterprise SSO", description: "Centralized sign-on and cleaner access governance for growing teams.", icon: "ShieldCheck" },
    ],
    benefits: [
      { title: "Single Source of Truth", description: "Eliminate duplicate entry across sales, warehouse, production, and finance." },
      { title: "Organization-Scoped Ergonomics", description: "Supports light, dark, and system appearance modes with workspace presets." },
      { title: "Built to Scale", description: "Multi-tenant design adapts cleanly as branches or entities expand." },
    ],
    useCases: [
      {
        title: "Multi-Warehouse Distribution",
        industry: "Trading & Distribution",
        problem: "Disconnected stock sheets across godowns causing overselling and delayed dispatch.",
        solution: "Unified inventory ledger connected directly to sales orders and procurement.",
        outcome: "Accurate location-level stock visibility and cleaner billing handoffs.",
      },
      {
        title: "SME Manufacturing Operations",
        industry: "Manufacturing",
        problem: "Raw material tracking, production notes, and GST accounting split across tools.",
        solution: "Connected manufacturing, multi-warehouse stock, and double-entry ledgers in one suite.",
        outcome: "Consistent operational traceability from raw material intake to invoice.",
      },
    ],
    technologies: [
      { name: "Next.js", category: "Frontend" },
      { name: "TypeScript", category: "Language" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Docker", category: "Deployment" },
    ],
    integrations: ["REST APIs", "Webhooks", "Enterprise SSO", "GST Billing Workflows"],
    targetIndustries: ["Manufacturing", "Distribution & Wholesale", "Multi-Branch SMEs", "Services"],
    deploymentOptions: ["Cloud SaaS (Multi-Tenant)", "Self-Hosted Docker Deployment"],
    securityCompliance: ["Organization Data Isolation", "Enterprise SSO", "Role-Based Access Control"],
    specifications: [
      { label: "Architecture", value: "Multi-Tenant Cloud ERP" },
      { label: "Accounting", value: "Double-Entry with GST" },
      { label: "Appearance", value: "Light / Dark / System Modes" },
      { label: "Access", value: "RBAC + Enterprise SSO" },
    ],
    faqs: [
      {
        question: "Can we roll out Nexmool ERP modules in phases?",
        answer: "Yes. Teams can launch core modules like Sales, Inventory, and Accounting first, then enable manufacturing and workflow automation as habits settle.",
      },
      {
        question: "Does Nexmool ERP support multiple organizations or branches?",
        answer: "Yes. The multi-tenant organization architecture isolates data cleanly per workspace.",
      },
    ],
    images: [],
    demoUrl: "https://nexmool.com/erp/",
    metaTitle: "Nexmool ERP — Multi-Tenant Cloud ERP Suite | Nexmool",
    metaDescription:
      "Unified multi-tenant cloud ERP covering Sales & CRM, Procurement, Multi-Warehouse Inventory, Manufacturing, Double-Entry Accounting & GST, Automation, Team Chat & SSO.",
    keywords: ["Nexmool ERP", "cloud ERP India", "multi-tenant ERP", "GST accounting ERP", "manufacturing ERP"],
    isActive: true,
    order: 1,
  },
  {
    name: "Custom E-Commerce Website",
    slug: "custom-ecommerce-website",
    tagline:
      "Fast, mobile-first custom online storefront with catalog, cart, order management & SEO.",
    description:
      "A bespoke e-commerce platform tailored for D2C brands, retail stores, and B2B distributors—featuring responsive product catalogs, order tracking, inventory management, and clean admin control.",
    fullDescription:
      "Move beyond slow, bloated templates with a custom e-commerce website owned 100% by your business. Built on Next.js, TypeScript, and PostgreSQL, the platform delivers fast mobile browsing, clean SEO-ready product pages, structured cart and checkout flows, webhook-ready payment integration, and a role-protected admin dashboard to manage categories, products, pricing, and orders.",
    category: "E-Commerce",
    heroBadge: "COMMERCE PLATFORM",
    features: [
      { title: "Mobile-First Storefront", description: "Fast product browsing and smooth checkout tuned for mobile shoppers." },
      { title: "Catalog & Variant Management", description: "Organize categories, SKUs, sizes, pricing, and media effortlessly." },
      { title: "Order & Inventory Tracking", description: "Link incoming orders directly to live stock status inside one database." },
      { title: "Admin CMS Dashboard", description: "Update products, banners, stock, and order statuses without editing code." },
      { title: "SEO-Ready Product Pages", description: "Clean URLs, unique metadata, canonicals, sitemaps, and sharing previews." },
    ],
    modules: [
      { name: "Storefront & Catalog", description: "Searchable, filterable product grids and responsive detail pages.", icon: "Store" },
      { name: "Cart & Checkout", description: "Validated checkout flow ready for standard payment gateway APIs.", icon: "ShoppingCart" },
      { name: "Order Management", description: "Track pending, confirmed, shipped, and delivered order states.", icon: "Package" },
      { name: "Inventory Sync", description: "Centralized stock tracking with clear admin controls.", icon: "Boxes" },
      { name: "Admin Panel", description: "Role-protected dashboard for catalog, customers, and orders.", icon: "LayoutDashboard" },
    ],
    benefits: [
      { title: "Full Code Ownership", description: "No recurring plugin lock-in—customize workflows as your store grows." },
      { title: "Built for Mobile Speed", description: "Server-rendered product pages and optimized images for Indian mobile networks." },
      { title: "ERP-Ready", description: "Clean data structure ready to connect directly with inventory or ERP systems." },
    ],
    useCases: [
      {
        title: "D2C Retail Brand Store",
        industry: "Retail & D2C",
        problem: "Heavy templates slowing mobile pages and hurting conversions.",
        solution: "Lightweight custom Next.js storefront with clean admin control.",
        outcome: "Faster mobile product discovery and streamlined order handling.",
      },
      {
        title: "B2B Wholesale Ordering Portal",
        industry: "Distribution",
        problem: "Dealers placing orders manually via phone calls and scattered chats.",
        solution: "Structured online catalog with dealer ordering and centralized tracking.",
        outcome: "Fewer order mistakes and clearer fulfillment status.",
      },
    ],
    technologies: [
      { name: "Next.js", category: "Frontend" },
      { name: "TypeScript", category: "Language" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Tailwind CSS", category: "Styling" },
      { name: "Cloudinary", category: "Media" },
    ],
    integrations: ["REST APIs", "Payment Gateway Webhooks", "Cloudinary Media", "WhatsApp / Email Alerts"],
    targetIndustries: ["D2C & Retail", "Fashion & Lifestyle", "Grocery & Essentials", "B2B Wholesale"],
    deploymentOptions: ["Docker Cloud Hosting", "Custom Domain with TLS"],
    securityCompliance: ["Zod Input Validation", "CSRF Protection", "Rate Limiting", "HttpOnly Auth"],
    specifications: [
      { label: "Stack", value: "Next.js, TypeScript, PostgreSQL" },
      { label: "Admin", value: "Built-in Role-Protected CMS" },
      { label: "Media", value: "Optimized Responsive Images" },
      { label: "SEO", value: "Canonical, Sitemap & Structured Data" },
    ],
    faqs: [
      {
        question: "Can this integrate with Indian payment gateways?",
        answer: "Yes. Checkout is structured for clean webhook-verified integration with standard payment gateways.",
      },
    ],
    images: [],
    demoUrl: "",
    metaTitle: "Custom E-Commerce Website Platform | Nexmool",
    metaDescription:
      "Fast, mobile-first custom e-commerce storefront and B2B ordering platform with catalog management, order tracking, admin CMS, and technical SEO.",
    keywords: ["custom ecommerce website", "online store development", "B2B ordering portal", "Nexmool"],
    isActive: true,
    order: 2,
  },
  {
    name: "Portfolio Website Platform",
    slug: "portfolio-website-platform",
    tagline:
      "Editorial, SEO-ready portfolio & case-study platform for agencies, studios, and creators.",
    description:
      "A refined, CMS-powered portfolio website built to showcase real case studies, services, team members, testimonials, and project inquiries—with crisp mobile responsiveness and technical SEO baked in.",
    fullDescription:
      "Designed for agencies, founders, architects, designers, and consultants who want their work to speak clearly. Manage projects, galleries, services, blog articles, client logos, and leads from a clean role-protected admin panel, while visitors enjoy fast server-rendered pages, accessible layouts, smooth lightweight motion, and polished WhatsApp/social link previews.",
    category: "Web Platform",
    heroBadge: "BRAND & CASE STUDIES",
    features: [
      { title: "Case Study Showcase", description: "Structured project pages covering problem, solution, stack, and live links." },
      { title: "Built-in Admin CMS", description: "Add or update portfolio projects, services, team, and blog posts with zero code edits." },
      { title: "Lead Inquiry Management", description: "Validated contact forms saving leads directly into a protected admin inbox." },
      { title: "Technical SEO Ready", description: "Dynamic sitemap, canonicals, Open Graph previews, and clean JSON-LD." },
      { title: "Fast & Responsive", description: "Designed for phones, tablets, laptops, and wide desktop screens." },
    ],
    modules: [
      { name: "Portfolio & Case Studies", description: "Rich dynamic project detail pages with related services.", icon: "Briefcase" },
      { name: "Services & Products", description: "Clear offering catalogs linking directly to project proof.", icon: "Layers" },
      { name: "Blog & Content Hub", description: "SEO-friendly long-form article publishing.", icon: "BookOpen" },
      { name: "Team & Clients", description: "Profiles and partner directories building real credibility.", icon: "Users" },
      { name: "Contact & Lead Inbox", description: "Spam-protected inquiry capture and admin management.", icon: "Mail" },
    ],
    benefits: [
      { title: "Zero Content Friction", description: "Non-technical team members can publish new projects in minutes." },
      { title: "Built to Rank", description: "Clean URLs, semantic headings, and structured metadata out of the box." },
      { title: "Distinct Brand Feel", description: "Custom typography, spacing, and visual identity instead of cookie-cutter templates." },
    ],
    useCases: [
      {
        title: "Agency & Studio Showcase",
        industry: "Agencies & Studios",
        problem: "Static portfolio pages requiring developer help for every update.",
        solution: "CMS-backed dynamic portfolio with structured case-study layouts.",
        outcome: "Effortless publishing and stronger presentation for prospective clients.",
      },
      {
        title: "Founder / Consultant Site",
        industry: "Consulting & Design",
        problem: "Scattered links and slow page builders hurting credibility.",
        solution: "Fast, focused personal brand site with clear inquiry flow.",
        outcome: "Clean first impression across mobile, desktop, and shared links.",
      },
    ],
    technologies: [
      { name: "Next.js", category: "Frontend" },
      { name: "TypeScript", category: "Language" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Tailwind CSS", category: "Styling" },
    ],
    integrations: ["Cloudinary Uploads", "SEO Sitemap & Robots", "Schema.org JSON-LD", "Email / Inquiry Flow"],
    targetIndustries: ["Software Agencies", "Design & Architecture Studios", "Photographers", "Consultants"],
    deploymentOptions: ["Docker Cloud Hosting", "Custom Domain with TLS"],
    securityCompliance: ["HttpOnly Session Auth", "CSRF Origin Checks", "Input Validation", "Rate Limiting"],
    specifications: [
      { label: "Stack", value: "Next.js App Router + PostgreSQL" },
      { label: "Editing", value: "Built-in Admin CMS" },
      { label: "SEO", value: "Sitemap, Canonicals & JSON-LD" },
      { label: "Responsive", value: "320px Mobile to 4K Desktop" },
    ],
    faqs: [
      {
        question: "Can we update portfolio items and blog posts ourselves?",
        answer: "Yes. Everything is editable through the built-in password-protected admin dashboard.",
      },
    ],
    images: [],
    demoUrl: "",
    metaTitle: "Portfolio Website Platform | Nexmool",
    metaDescription:
      "CMS-powered portfolio and case-study website platform for agencies, studios, and consultants with fast mobile UX and technical SEO.",
    keywords: ["portfolio website platform", "agency website CMS", "case study website", "Nexmool"],
    isActive: true,
    order: 3,
  },
  {
    name: "Cafe & Restaurant Menu & Table Booking Software",
    slug: "cafe-restaurant-menu-table-booking",
    tagline:
      "Custom digital menu, QR ordering-ready catalog & live table reservation software for cafes and restaurants.",
    description:
      "Purpose-built hospitality software allowing cafes and restaurants to manage digital menus, categories, pricing, daily specials, and smooth online table bookings from one easy admin dashboard.",
    fullDescription:
      "Replace outdated PDF menus and chaotic phone-call reservations with custom software built for real cafe and restaurant service. Guests browse crisp, fast-loading mobile menus (ideal for QR codes at tables), filter categories and dietary tags, and reserve tables for their preferred date, time, and party size. Staff manage menu availability, table slots, and incoming bookings effortlessly from a clean admin portal.",
    category: "Hospitality",
    heroBadge: "CAFE & RESTAURANT SOFTWARE",
    features: [
      { title: "Fast Digital / QR Menu", description: "Crisp mobile menu categories, descriptions, images, and veg/non-veg tags." },
      { title: "Online Table Reservations", description: "Guests pick date, time slot, party size, and contact details smoothly." },
      { title: "Real-Time Availability Toggle", description: "Mark dishes sold out or pause booking slots instantly from admin." },
      { title: "Daily Specials & Combos", description: "Highlight seasonal dishes, chef specials, or happy-hour combos." },
      { title: "Booking Management Dashboard", description: "View, confirm, seat, or cancel reservations in one clean queue." },
    ],
    modules: [
      { name: "Digital Menu & Categories", description: "Organized sections for starters, mains, beverages, desserts, and specials.", icon: "UtensilsCrossed" },
      { name: "QR Code Table Access", description: "Mobile-first menu layout built for instant scanning right at the table.", icon: "QrCode" },
      { name: "Table Reservation Engine", description: "Time-slot, guest-count, and contact capture with validation.", icon: "CalendarCheck" },
      { name: "Admin Booking Queue", description: "Track pending, confirmed, seated, and cancelled table bookings.", icon: "ClipboardList" },
      { name: "Menu Availability Controls", description: "Toggle item pricing, descriptions, and stock status anytime.", icon: "ToggleRight" },
    ],
    benefits: [
      { title: "No More Reprinting Menus", description: "Update prices, add seasonal specials, or mark sold-out items instantly." },
      { title: "Less Phone Chaos", description: "Accept clean, structured table bookings online—even during peak service." },
      { title: "Zero Commission Lock-In", description: "Own your guest experience and reservations directly instead of paying aggregator fees." },
    ],
    useCases: [
      {
        title: "Modern Cafe QR Menu",
        industry: "Cafes & Bakeries",
        problem: "Guests struggling to pinch-and-zoom slow PDF menus on phones.",
        solution: "Fast, structured mobile web menu accessible straight from table QR codes.",
        outcome: "Effortless browsing and instant menu updates for staff.",
      },
      {
        title: "Fine-Dining Table Reservations",
        industry: "Restaurants",
        problem: "Missed phone calls and double-booked tables during weekend rushes.",
        solution: "Structured online reservation flow with admin booking status management.",
        outcome: "Organized seating schedules and smoother guest arrival.",
      },
    ],
    technologies: [
      { name: "Next.js", category: "Frontend" },
      { name: "TypeScript", category: "Language" },
      { name: "PostgreSQL", category: "Database" },
      { name: "Tailwind CSS", category: "Styling" },
    ],
    integrations: ["QR Code Table Links", "REST APIs", "WhatsApp / Email Notifications", "Cloudinary Food Photos"],
    targetIndustries: ["Cafes & Coffee Shops", "Fine-Dining Restaurants", "Cloud Kitchens", "Bakeries & Lounges"],
    deploymentOptions: ["Cloud Hosted (Custom Domain)", "Self-Hosted Docker"],
    securityCompliance: ["Validated Booking Forms", "Rate Limiting", "Role-Protected Staff Dashboard"],
    specifications: [
      { label: "Menu", value: "Mobile-First Digital & QR Ready" },
      { label: "Bookings", value: "Date, Time Slot & Guest Count" },
      { label: "Admin", value: "Live Dish Toggle & Booking Queue" },
      { label: "Ownership", value: "Custom Brand & Zero Commissions" },
    ],
    faqs: [
      {
        question: "Can staff instantly hide a dish that runs out?",
        answer: "Yes. Menu items can be toggled active or inactive anytime right from the admin panel.",
      },
      {
        question: "Does it work on customer phones without downloading an app?",
        answer: "Yes. The menu and table booking flow run straight in any mobile browser—ideal for QR table cards and Instagram bio links.",
      },
    ],
    images: [],
    demoUrl: "",
    metaTitle: "Cafe & Restaurant Menu & Table Booking Software | Nexmool",
    metaDescription:
      "Custom digital QR menu and online table booking software for cafes and restaurants—manage dishes, pricing, availability, and reservations in one dashboard.",
    keywords: ["restaurant menu software", "cafe QR menu", "table booking software", "restaurant reservation system", "Nexmool"],
    isActive: true,
    order: 4,
  },
];

async function main() {
  const apply = process.argv.includes("--apply");

  if (!apply) {
    console.log("DRY RUN (no database writes). Products prepared:");
    for (const p of SEED_PRODUCTS) {
      console.log(`  - [${p.order}] ${p.name} (/products/${p.slug}) — ${p.category}`);
    }
    console.log("\nRun with: npx tsx scripts/seed-products.ts --apply");
    return;
  }

  let inserted = 0;
  for (const product of SEED_PRODUCTS) {
    const res = await db
      .insert(products)
      .values(product)
      .onConflictDoNothing({ target: products.slug })
      .returning({ slug: products.slug });
    if (res.length > 0) {
      inserted++;
      console.log(`Inserted: ${product.slug}`);
    } else {
      console.log(`Skipped (already exists): ${product.slug}`);
    }
  }

  console.log(`Done. Inserted ${inserted}/${SEED_PRODUCTS.length} products.`);
}

main()
  .catch((err) => {
    const cause = err && typeof err === "object" && "cause" in err ? (err as { cause?: unknown }).cause : undefined;
    console.error(
      "Seed products failed:",
      err instanceof Error ? err.message : err,
      cause instanceof Error ? `| Cause: ${cause.message}` : ""
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.argv.includes("--apply")) {
      await getPool().end();
    }
  });
