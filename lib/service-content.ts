

const drafts = [
  {
    title: "ERP Software Development",
    slug: "erp-software-development",
    tagline: "Custom ERP systems tailored to your inventory, billing, HR, and operations.",
    heroBadge: "ENTERPRISE ERP",
    icon: "Layers",
    shortDescription:
      "End-to-end ERP platforms engineered around your exact workflows — inventory, GST billing, procurement, payroll, and real-time reporting.",
    fullDescription:
      "Off-the-shelf ERPs force your team to adapt to rigid software. We design and build modular ERP systems in Next.js, Node.js, and PostgreSQL that automate approvals, connect branches, enforce role-based access, and give leadership live operational dashboards.",
    problemsSolved: [
      {
        problem: "Disconnected spreadsheets and duplicate data entry across departments.",
        solution: "A single PostgreSQL-backed system of record with audit logs and automated workflows.",
      },
      {
        problem: "High recurring per-seat licensing fees for unused ERP modules.",
        solution: "Custom-built software you own outright with only the modules your business uses.",
      },
    ],
    process: [
      { step: 1, title: "Workflow Discovery", description: "Map existing departments, approvals, and compliance needs." },
      { step: 2, title: "Data & Module Architecture", description: "Design relational schema, RBAC roles, and API contracts." },
      { step: 3, title: "Iterative Delivery", description: "Ship core modules first (billing, inventory, dashboards) in weekly demos." },
      { step: 4, title: "Migration & Training", description: "Import legacy data safely and train operations teams." },
    ],
    technologies: [
      { name: "Next.js", category: "frontend" },
      { name: "TypeScript", category: "language" },
      { name: "PostgreSQL", category: "database" },
      { name: "Node.js", category: "backend" },
    ],
    faqs: [
      {
        question: "Can you migrate our data from Excel or Tally into a custom ERP?",
        answer: "Yes. We validate, clean, and import structured historical records from spreadsheets or legacy systems during onboarding.",
      },
      {
        question: "Will our team have role-based permissions?",
        answer: "Yes. Every module supports granular roles (admin, manager, accountant, staff) enforced on the server.",
      },
    ],
    metaTitle: "Custom ERP Software Development in India | MARK2",
    metaDescription:
      "Build custom ERP software tailored to inventory, GST billing, HR, and multi-branch operations with MARK2. Full ownership, zero per-seat lock-in.",
    keywords: ["ERP software development India", "custom ERP", "business automation ERP", "GST billing ERP"],
    order: 1,
  },
  {
    title: "Web Development",
    slug: "web-development",
    tagline: "Fast, SEO-ready websites and web applications built with Next.js.",
    heroBadge: "WEB ENGINEERING",
    icon: "Globe",
    shortDescription:
      "Marketing websites, SaaS dashboards, and customer portals engineered for Core Web Vitals, accessibility, and lead conversion.",
    fullDescription:
      "We build responsive, server-rendered web applications using Next.js, React, TypeScript, and Tailwind CSS. Every build includes clean semantic HTML, technical SEO metadata, structured data, strict security headers, and CMS controls so your team can update content easily.",
    problemsSolved: [
      {
        problem: "Slow websites that fail Core Web Vitals and lose search rankings.",
        solution: "SSR/SSG rendering, optimized images, lean JS bundles, and semantic SEO markup.",
      },
      {
        problem: "Hardcoded content that requires developers for simple text updates.",
        solution: "Clean admin CMS panels for editing pages, blogs, navigation, and lead forms.",
      },
    ],
    process: [
      { step: 1, title: "Information Architecture", description: "Plan page hierarchy, SEO keyword map, and conversion flows." },
      { step: 2, title: "UI/UX Design", description: "Responsive layouts tested from 360px mobile to wide desktop." },
      { step: 3, title: "Full-Stack Build", description: "Next.js App Router, strict TypeScript, API validation, and CMS." },
      { step: 4, title: "QA & Launch", description: "Lighthouse, accessibility, security checks, and Search Console setup." },
    ],
    technologies: [
      { name: "Next.js", category: "frontend" },
      { name: "React", category: "frontend" },
      { name: "Tailwind CSS", category: "frontend" },
      { name: "PostgreSQL", category: "database" },
    ],
    faqs: [
      {
        question: "Are your websites mobile-friendly and SEO-ready?",
        answer: "Yes. Every site ships with responsive layouts, dynamic sitemaps, canonical tags, Open Graph metadata, and valid JSON-LD.",
      },
      {
        question: "Can we update text and images ourselves after launch?",
        answer: "Yes. We provide a role-protected admin panel for managing copy, media, blogs, and settings.",
      },
    ],
    metaTitle: "Web Development Company in India — Next.js & SaaS | MARK2",
    metaDescription:
      "Custom websites, SaaS platforms, and Next.js web applications built for speed, technical SEO, security, and lead generation.",
    keywords: ["web development India", "Next.js agency", "custom website development", "SaaS web app"],
    order: 2,
  },
  {
    title: "Mobile App Development",
    slug: "mobile-app-development",
    tagline: "Cross-platform Android and iOS apps connected seamlessly to your backend.",
    heroBadge: "MOBILE ENGINEERING",
    icon: "Smartphone",
    shortDescription:
      "Native-feel Android and iOS applications for customers, field staff, and delivery operations with offline resilience and push alerts.",
    fullDescription:
      "We engineer mobile apps that share clean APIs with your web and ERP systems. From consumer apps to internal field-force tools, we prioritize smooth UI, reliable authentication, push notifications, and Play Store / App Store readiness.",
    problemsSolved: [
      {
        problem: "Separate Android and iOS codebases doubling development cost.",
        solution: "Cross-platform architecture sharing business logic, APIs, and design tokens.",
      },
      {
        problem: "Apps breaking on flaky mobile networks.",
        solution: "Optimistic UI updates, retry queues, and graceful offline handling.",
      },
    ],
    process: [
      { step: 1, title: "Product Scoping", description: "Define user journeys, screens, and backend API requirements." },
      { step: 2, title: "Prototype & Design", description: "Interactive mobile flows optimized for one-handed use." },
      { step: 3, title: "App & API Build", description: "Implement screens, auth, notifications, and analytics." },
      { step: 4, title: "Testing & Release", description: "Device testing and Play Store / App Store submission support." },
    ],
    technologies: [
      { name: "React Native", category: "mobile" },
      { name: "TypeScript", category: "language" },
      { name: "Node.js", category: "backend" },
      { name: "PostgreSQL", category: "database" },
    ],
    faqs: [
      {
        question: "Do you build for both Android and iOS?",
        answer: "Yes. Using cross-platform frameworks, we ship to both Google Play and the Apple App Store from a unified codebase.",
      },
    ],
    metaTitle: "Mobile App Development (Android & iOS) in India | MARK2",
    metaDescription:
      "Custom Android and iOS mobile app development built for reliability, performance, and seamless integration with your web or ERP backend.",
    keywords: ["mobile app development India", "Android iOS app", "React Native development"],
    order: 3,
  },
  {
    title: "Custom Software Development",
    slug: "custom-software-development",
    tagline: "Purpose-built internal tools, APIs, portals, and workflow automation.",
    heroBadge: "BESPOKE SOFTWARE",
    icon: "Code2",
    shortDescription:
      "Tailored software engineered for unique business models, third-party integrations, and complex data workflows.",
    fullDescription:
      "When generic SaaS tools fall short, we architect custom software tailored to your competitive advantage — including partner portals, billing engines, REST/GraphQL APIs, automated reporting pipelines, and legacy modernization.",
    problemsSolved: [
      {
        problem: "Teams wasting hours moving data manually between disconnected tools.",
        solution: "Automated API integrations, webhooks, and centralized business logic.",
      },
      {
        problem: "Legacy software that is slow, insecure, or difficult to extend.",
        solution: "Clean modular TypeScript architecture with automated tests and clear documentation.",
      },
    ],
    process: [
      { step: 1, title: "Technical Audit", description: "Review existing systems, bottlenecks, and security risks." },
      { step: 2, title: "System Blueprint", description: "Database schema, API specs, and milestone plan." },
      { step: 3, title: "Build & Integrate", description: "Iterative engineering with automated validation and reviews." },
      { step: 4, title: "Handover & Support", description: "Documentation, team training, and ongoing enhancements." },
    ],
    technologies: [
      { name: "TypeScript", category: "language" },
      { name: "Node.js", category: "backend" },
      { name: "PostgreSQL", category: "database" },
      { name: "Next.js", category: "frontend" },
    ],
    faqs: [
      {
        question: "Do we own the source code of custom software you build?",
        answer: "Yes. Upon completion and payment per agreement, you receive full repository ownership and documentation.",
      },
    ],
    metaTitle: "Custom Software Development Services in India | MARK2",
    metaDescription:
      "Tailored internal tools, APIs, customer portals, and workflow automation engineered cleanly for growing businesses in India and worldwide.",
    keywords: ["custom software development India", "bespoke software", "API integration"],
    order: 4,
  },
  {
    title: "Server Management",
    slug: "server-management",
    tagline: "Proactive Linux server administration, hardening, monitoring, and backups.",
    heroBadge: "INFRASTRUCTURE OPS",
    icon: "Server",
    shortDescription:
      "Keep production servers secure, patched, monitored, and backed up with clear recovery procedures and uptime visibility.",
    fullDescription:
      "We help businesses manage Linux VPS and dedicated servers with SSH hardening, firewall rules, SSL certificate automation, log monitoring, database backups, and performance tuning — so your applications stay reliable as traffic grows.",
    problemsSolved: [
      {
        problem: "Unpatched servers vulnerable to exploits or sudden downtime.",
        solution: "Scheduled security patching, firewall hardening, and proactive health alerts.",
      },
      {
        problem: "No tested backup or disaster recovery plan.",
        solution: "Automated off-site backups with documented restore drills.",
      },
    ],
    process: [
      { step: 1, title: "Server Audit", description: "Inspect OS, open ports, SSL, backups, and resource usage." },
      { step: 2, title: "Hardening", description: "Configure firewall, SSH keys, fail2ban, and least-privilege users." },
      { step: 3, title: "Monitoring & Backups", description: "Set up uptime checks, alerts, and automated database snapshots." },
      { step: 4, title: "Ongoing Maintenance", description: "Monthly updates, capacity reviews, and incident response." },
    ],
    technologies: [
      { name: "Linux", category: "devops" },
      { name: "Nginx", category: "devops" },
      { name: "PostgreSQL", category: "database" },
    ],
    faqs: [
      {
        question: "Do you manage existing VPS or dedicated servers?",
        answer: "Yes. We audit and harden existing Linux servers before taking over routine patching, backups, and monitoring.",
      },
    ],
    metaTitle: "Server Management & Linux Administration Services | MARK2",
    metaDescription:
      "Reliable Linux server management, security hardening, automated backups, and uptime monitoring for businesses running production apps.",
    keywords: ["server management India", "Linux administration", "VPS management", "server hardening"],
    order: 5,
  },
  {
    title: "Cloud Deployment",
    slug: "cloud-deployment",
    tagline: "Reliable, cost-aware deployments across AWS, GCP, and modern cloud platforms.",
    heroBadge: "CLOUD ENGINEERING",
    icon: "Cloud",
    shortDescription:
      "Move applications from local machines to resilient, observable cloud environments with clean networking, TLS, and cost guardrails.",
    fullDescription:
      "We architect and execute production cloud deployments tailored to your workload — whether serverless Next.js platforms, containerized APIs, or managed PostgreSQL databases — focusing on predictable billing, security isolation, and zero-drama rollouts.",
    problemsSolved: [
      {
        problem: "Unpredictable cloud bills from over-provisioned resources.",
        solution: "Right-sized instances, caching layers, and budget alerting from day one.",
      },
      {
        problem: "Manual, error-prone production deployments.",
        solution: "Repeatable environment configuration, secrets management, and health-checked rollouts.",
      },
    ],
    process: [
      { step: 1, title: "Workload Assessment", description: "Evaluate traffic patterns, compliance, and monthly budget." },
      { step: 2, title: "Architecture Plan", description: "Design networking, TLS, managed DB, and secret storage." },
      { step: 3, title: "Deployment", description: "Provision environments, migrate data, and verify health checks." },
      { step: 4, title: "Cost & Ops Review", description: "Set billing alerts and document runbooks for your team." },
    ],
    technologies: [
      { name: "AWS", category: "devops" },
      { name: "Google Cloud", category: "devops" },
      { name: "Docker", category: "devops" },
    ],
    faqs: [
      {
        question: "Which cloud providers do you support?",
        answer: "We work with AWS, Google Cloud, DigitalOcean, Vercel, and self-managed VPS environments depending on your needs.",
      },
    ],
    metaTitle: "Cloud Deployment Services (AWS, GCP & VPS) in India | MARK2",
    metaDescription:
      "Secure, cost-aware cloud deployment services for web apps, APIs, and databases with proper TLS, backups, and monitoring.",
    keywords: ["cloud deployment India", "AWS deployment", "GCP consulting", "cloud migration"],
    order: 6,
  },
  {
    title: "CI/CD Pipeline Services",
    slug: "ci-cd-pipelines",
    tagline: "Automated testing, builds, and safe zero-downtime releases.",
    heroBadge: "RELEASE AUTOMATION",
    icon: "GitBranch",
    shortDescription:
      "Eliminate manual FTP uploads and broken deployments with automated lint, type-check, test, build, and rollback pipelines.",
    fullDescription:
      "We design CI/CD pipelines for client engineering teams so every pull request is automatically checked and every production release is repeatable, auditable, and reversible in seconds.",
    problemsSolved: [
      {
        problem: "Manual deployments causing downtime and missed configuration steps.",
        solution: "Automated build, migrate, health-check, and rollback workflows.",
      },
      {
        problem: "Bugs reaching production without automated checks.",
        solution: "Mandatory lint, type-check, unit test, and security scan gates before merge.",
      },
    ],
    process: [
      { step: 1, title: "Release Audit", description: "Identify manual steps, flaky builds, and deployment bottlenecks." },
      { step: 2, title: "Quality Gates", description: "Automate lint, type-check, test suites, and dependency audits." },
      { step: 3, title: "Deploy Automation", description: "Configure staging previews, production approvals, and rollbacks." },
      { step: 4, title: "Team Enablement", description: "Document branching and release workflows for developers." },
    ],
    technologies: [
      { name: "GitHub Actions", category: "devops" },
      { name: "Docker", category: "devops" },
      { name: "Vitest", category: "devops" },
    ],
    faqs: [
      {
        question: "Can you set up CI/CD for an existing repository?",
        answer: "Yes. We integrate smoothly into existing GitHub, GitLab, or Bitbucket repositories with minimal disruption.",
      },
    ],
    metaTitle: "CI/CD Pipeline Setup & Release Automation Services | MARK2",
    metaDescription:
      "Automate testing, builds, staging previews, and zero-downtime deployments with clean CI/CD pipelines tailored to your engineering team.",
    keywords: ["CI/CD services India", "release automation", "GitHub Actions setup", "zero-downtime deploy"],
    order: 7,
  },
  {
    title: "DevOps Consulting",
    slug: "devops-consulting",
    tagline: "Bridge development and operations for faster, safer software delivery.",
    heroBadge: "DEVOPS STRATEGY",
    icon: "Cpu",
    shortDescription:
      "Practical DevOps guidance covering observability, security posture, incident response, containerization, and developer velocity.",
    fullDescription:
      "Our DevOps consulting helps startups and growing teams move past ad-hoc operations. We introduce clear observability, structured logging, secret hygiene, infrastructure-as-code practices, and reliable release cadences without unnecessary complexity.",
    problemsSolved: [
      {
        problem: "Engineers spending too much time firefighting outages instead of shipping features.",
        solution: "Structured logging, alerting, runbooks, and repeatable environments.",
      },
      {
        problem: "Over-engineered infrastructure that small teams cannot maintain.",
        solution: "Right-sized architecture matched to your actual traffic and team size.",
      },
    ],
    process: [
      { step: 1, title: "Operations Review", description: "Assess delivery speed, reliability, observability, and security." },
      { step: 2, title: "Roadmap", description: "Prioritize high-impact improvements without disrupting product work." },
      { step: 3, title: "Implementation", description: "Roll out monitoring, logging, containerization, and release standards." },
      { step: 4, title: "Knowledge Transfer", description: "Pair with your engineers so ownership stays internal." },
    ],
    technologies: [
      { name: "Docker", category: "devops" },
      { name: "Linux", category: "devops" },
      { name: "Nginx", category: "devops" },
    ],
    faqs: [
      {
        question: "Do small teams really need DevOps consulting?",
        answer: "Yes — right-sized DevOps saves small teams hours every week by preventing outages, manual deploys, and surprise cloud costs.",
      },
    ],
    metaTitle: "DevOps Consulting Services in India | MARK2",
    metaDescription:
      "Practical DevOps consulting for startups and enterprises: observability, release automation, security hygiene, and scalable infrastructure.",
    keywords: ["DevOps consulting India", "DevOps services", "site reliability", "infrastructure consulting"],
    order: 8,
  },
];

export const serviceContent = drafts.map(service => ({ ...service, isActive: true }));
