CREATE TABLE "blog_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"excerpt" text NOT NULL,
	"content" text NOT NULL,
	"featured_image" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'Engineering' NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"author" jsonb DEFAULT '{"name":"MARK2 Team","role":"Technical Architect","avatar":""}'::jsonb NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"meta_title" text DEFAULT '',
	"meta_description" text DEFAULT '',
	"read_time" text DEFAULT '5 min read' NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone DEFAULT now(),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "blog_posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text DEFAULT '',
	"logo_url" text DEFAULT '' NOT NULL,
	"industry" text DEFAULT 'Technology' NOT NULL,
	"website" text DEFAULT '',
	"tagline" text DEFAULT '',
	"description" text DEFAULT '',
	"about_partnership" text DEFAULT '',
	"services_provided" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"partnership_year" text DEFAULT '',
	"company_size" text DEFAULT '',
	"location" text DEFAULT '',
	"testimonial_quote" text DEFAULT '',
	"testimonial_author" text DEFAULT '',
	"testimonial_role" text DEFAULT '',
	"testimonial_photo" text DEFAULT '',
	"key_achievements" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"erp_technology_stack" jsonb,
	"erp_modules" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"seo_services" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"case_study_slug" text DEFAULT '',
	"is_featured" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "faq_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"category" text DEFAULT 'General' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_id" uuid NOT NULL,
	"job_title" text NOT NULL,
	"job_slug" text NOT NULL,
	"applicant_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text DEFAULT '',
	"location" text DEFAULT '',
	"current_role" text DEFAULT '',
	"experience_years" text DEFAULT '',
	"notice_period" text DEFAULT '',
	"portfolio_url" text DEFAULT '',
	"linkedin_url" text DEFAULT '',
	"resume_url" text DEFAULT '',
	"cover_letter" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"notes" text DEFAULT '',
	"rating" integer DEFAULT 0,
	"interview_date" timestamp with time zone,
	"interview_link" text DEFAULT '',
	"stage_history" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"department" text DEFAULT 'Engineering' NOT NULL,
	"location" text DEFAULT 'Remote' NOT NULL,
	"work_mode" text DEFAULT 'Remote' NOT NULL,
	"employment_type" text DEFAULT 'Full-time' NOT NULL,
	"experience_level" text DEFAULT 'Mid Level' NOT NULL,
	"salary_range" text DEFAULT '',
	"summary" text NOT NULL,
	"description" text NOT NULL,
	"responsibilities" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"requirements" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"nice_to_have" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"skills" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"benefits" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"application_deadline" timestamp with time zone,
	"apply_url" text DEFAULT '',
	"status" text DEFAULT 'open' NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"meta_title" text DEFAULT '',
	"meta_description" text DEFAULT '',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jobs_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "legal_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"subtitle" text DEFAULT '' NOT NULL,
	"badge" text DEFAULT 'Legal' NOT NULL,
	"last_updated" text DEFAULT 'September 2026' NOT NULL,
	"contact_email" text DEFAULT 'hello@mark2.in' NOT NULL,
	"sections" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "legal_documents_type_unique" UNIQUE("type")
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"filename" text NOT NULL,
	"original_name" text NOT NULL,
	"url" text NOT NULL,
	"public_id" text DEFAULT '',
	"size" integer NOT NULL,
	"mime_type" text NOT NULL,
	"width" integer,
	"height" integer,
	"alt_text" text DEFAULT '',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text DEFAULT '',
	"project_type" text NOT NULL,
	"budget_range" text NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"notes" text DEFAULT '',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "portfolio_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"category" text NOT NULL,
	"client_name" text NOT NULL,
	"client_logo" text DEFAULT '',
	"industry" text NOT NULL,
	"one_liner" text NOT NULL,
	"short_description" text DEFAULT '',
	"full_description" text DEFAULT '',
	"overview" text DEFAULT '',
	"problem" text NOT NULL,
	"solution" text NOT NULL,
	"challenges" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"solutions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"key_features" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"results" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"impact_metrics" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"tech_stack" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"start_date" text NOT NULL,
	"launch_date" text NOT NULL,
	"duration_label" text NOT NULL,
	"status" text DEFAULT 'completed' NOT NULL,
	"team_members" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cover_image" text DEFAULT '',
	"hero_image" text DEFAULT '',
	"screenshots" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"gallery_images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"live_url" text DEFAULT '',
	"github_url" text DEFAULT '',
	"related_service_slugs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"testimonial" jsonb,
	"meta_title" text DEFAULT '',
	"meta_description" text DEFAULT '',
	"keywords" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "portfolio_items_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "pricing_tiers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"price" text NOT NULL,
	"period" text DEFAULT 'project' NOT NULL,
	"description" text NOT NULL,
	"features" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_popular" boolean DEFAULT false NOT NULL,
	"cta_text" text DEFAULT 'Get Started' NOT NULL,
	"cta_href" text DEFAULT '/contact' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text DEFAULT '',
	"order" integer DEFAULT 0 NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"tagline" text NOT NULL,
	"description" text NOT NULL,
	"full_description" text DEFAULT '',
	"category" text DEFAULT 'ERP' NOT NULL,
	"hero_badge" text DEFAULT 'ENTERPRISE PLATFORM',
	"features" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"modules" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"benefits" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"use_cases" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"integrations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"target_industries" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"deployment_options" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"security_compliance" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"specifications" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"faqs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"demo_url" text DEFAULT '',
	"meta_title" text DEFAULT '',
	"meta_description" text DEFAULT '',
	"keywords" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"reset_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"tagline" text DEFAULT '',
	"hero_badge" text DEFAULT 'ENGINEERING & DEVELOPMENT',
	"icon" text DEFAULT 'Globe' NOT NULL,
	"short_description" text NOT NULL,
	"full_description" text NOT NULL,
	"target_audience" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"problems_solved" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"features" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"deliverables" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"benefits" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"process" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"why_choose_us" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"faqs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"related_service_slugs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"meta_title" text DEFAULT '',
	"meta_description" text DEFAULT '',
	"keywords" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"featured_image" text DEFAULT '',
	"order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"site_name" text DEFAULT 'MARK2' NOT NULL,
	"tagline" text DEFAULT 'We Build Digital Products That Scale' NOT NULL,
	"description" text DEFAULT 'A product-engineering agency that ships web apps, mobile apps, ERP/SaaS systems, and AI automation for startups and growing businesses.' NOT NULL,
	"logo_url" text DEFAULT '',
	"favicon_url" text DEFAULT '',
	"contact_email" text DEFAULT 'hello@mark2.in' NOT NULL,
	"contact_phone" text DEFAULT '' NOT NULL,
	"address" text DEFAULT 'Mumbai, India & Global Remote' NOT NULL,
	"google_maps_url" text DEFAULT '',
	"social_links" jsonb DEFAULT '{"linkedin":"https://www.linkedin.com/company/mark2-technologies","github":"https://github.com/aadityaexe/mark","twitter":"https://x.com/mark2_in","instagram":"","facebook":""}'::jsonb NOT NULL,
	"hero" jsonb DEFAULT '{"badge":"PRODUCT ENGINEERING AGENCY","headline":"We build digital products that scale.","subheadline":"From MVP to enterprise systems — we design, engineer, and ship high-performance web applications, mobile apps, and custom software.","ctaPrimaryText":"Start a Project","ctaPrimaryHref":"/contact","ctaSecondaryText":"Explore Work","ctaSecondaryHref":"/portfolio"}'::jsonb NOT NULL,
	"about" jsonb DEFAULT '{"subtitle":"MARK2 was founded with a single mission: to build scalable, maintainable software that solves real business problems. No shortcuts, no black boxes.","mission":"To empower businesses by building mission-critical software solutions with uncompromising engineering rigor.","vision":"To be the premier engineering partner for visionary founders and forward-thinking enterprises worldwide.","story":"Founded by engineers who spent years architecting high-traffic distributed systems, MARK2 was built on the belief that code quality and business velocity do not have to be trade-offs."}'::jsonb NOT NULL,
	"seo" jsonb DEFAULT '{"defaultTitle":"MARK2 — We Build Digital Products That Scale","defaultDescription":"A product-engineering agency that ships web apps, mobile apps, ERP/SaaS systems, and AI automation for startups and growing businesses.","keywords":[],"ogImageUrl":""}'::jsonb NOT NULL,
	"stats" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"why_choose_us" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"process_steps" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"footer" jsonb DEFAULT '{"copyrightText":"© 2025 MARK2. All rights reserved.","disclaimer":"Engineered with precision for global teams."}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "team_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"role" text NOT NULL,
	"specialization" text NOT NULL,
	"photo" text DEFAULT '' NOT NULL,
	"bio" text NOT NULL,
	"tech_tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"social_links" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"years_experience" integer NOT NULL,
	"joined_date" text NOT NULL,
	"certifications" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"currently_working_on" text DEFAULT '',
	"quote" text DEFAULT '',
	"is_active" boolean DEFAULT true NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "team_members_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_name" text NOT NULL,
	"company" text NOT NULL,
	"role" text DEFAULT 'Client' NOT NULL,
	"photo" text DEFAULT '' NOT NULL,
	"review" text NOT NULL,
	"rating" integer DEFAULT 5 NOT NULL,
	"is_featured" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"name" text NOT NULL,
	"role" text DEFAULT 'editor' NOT NULL,
	"token_version" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "job_applications" ADD CONSTRAINT "job_applications_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "clients_slug_idx" ON "clients" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "job_applications_job_id_idx" ON "job_applications" USING btree ("job_id");--> statement-breakpoint
CREATE INDEX "job_applications_status_created_idx" ON "job_applications" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "jobs_status_featured_order_idx" ON "jobs" USING btree ("status","is_featured","order","created_at");--> statement-breakpoint
CREATE INDEX "jobs_filters_idx" ON "jobs" USING btree ("department","work_mode","employment_type");--> statement-breakpoint
CREATE INDEX "media_created_idx" ON "media" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "messages_status_created_idx" ON "messages" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "messages_created_idx" ON "messages" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "rate_limits_reset_at_idx" ON "rate_limits" USING btree ("reset_at");