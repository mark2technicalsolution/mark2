import { SEO_CONFIG } from "@/lib/seo/config";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe, MessageSquare, Link as LinkIcon, Share2 } from "lucide-react";
import { FooterMarquee } from "./FooterMarquee";
import { NexmoolLogo } from "@/components/ui/NexmoolLogo";
import { NexmoolMark } from "@/components/ui/NexmoolMark";
import { getSettingsData } from "@/lib/db-helpers";

export async function Footer() {
  const settings = await getSettingsData();
  const siteName = settings?.siteName || SEO_CONFIG.siteName;
  const email = settings?.contactEmail || SEO_CONFIG.contactEmail;
  const description = settings?.description || "We build digital products that scale. A product-engineering agency for startups and growing businesses.";
  const copyright = settings?.footer?.copyrightText || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`;
  
  const twitter = settings?.socialLinks?.twitter;
  const linkedin = settings?.socialLinks?.linkedin;
  const github = settings?.socialLinks?.github;
  const instagram = settings?.socialLinks?.instagram;

  return (
    <footer className="bg-surface-2 border-t border-[var(--color-border)] pt-14 md:pt-16 pb-8 overflow-hidden relative">
      <div className="container-site mb-12 md:mb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">

          {/* Brand & Availability */}
          <div className="lg:col-span-2 space-y-6 sm:space-y-8">
            <div className="text-center md:text-left">
              <Link
                href="/"
                aria-label={SEO_CONFIG.siteName}
                className="inline-flex items-center justify-center md:justify-start gap-3 sm:gap-4 text-text-primary hover:opacity-85 transition-opacity max-w-full"
              >
                <NexmoolMark className="h-9 sm:h-11 md:h-12 lg:h-14 w-auto shrink-0" />
                <NexmoolLogo className="h-8 sm:h-10 md:h-12 lg:h-14 w-auto max-w-full" />
              </Link>
            </div>
            <p className="text-text-secondary max-w-sm text-[15px] leading-relaxed break-words">
              {description}
            </p>

            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-[var(--color-border)] bg-surface-1 max-w-full flex-wrap">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
              </span>
              <span className="text-xs sm:text-sm font-medium text-text-primary">Available for new projects</span>
            </div>
          </div>
          {/* Quick Links */}
          <div>
            <h4 className="text-text-primary font-medium mb-6">Navigation</h4>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              {[
                { label: 'About', href: '/about' },
                { label: 'Services', href: '/services' },
                { label: 'Products', href: '/products' },
                { label: 'Portfolio', href: '/portfolio' },
                { label: 'Clients', href: '/clients' },
                { label: 'Team', href: '/team' },
                { label: 'Careers', href: '/careers' },
                { label: 'Blog', href: '/blog' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Contact', href: '/contact' },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1 group text-sm"
                >
                  {item.label}
                  <ArrowUpRight size={12} className="opacity-0 -translate-y-0.5 translate-x-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all" />
                </Link>
              ))}
            </div>
          </div>
          {/* Socials & Contact */}
          <div>
            <h4 className="text-text-primary font-medium mb-6">Connect</h4>
            <ul className="space-y-3 text-sm">
              {twitter && (
                <li>
                  <a
                    href={twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-secondary hover:text-text-primary transition-colors flex items-center gap-2 group"
                  >
                    <MessageSquare size={15} /> Twitter / X
                  </a>
                </li>
              )}
              {linkedin && (
                <li>
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-secondary hover:text-text-primary transition-colors flex items-center gap-2 group"
                  >
                    <LinkIcon size={15} /> LinkedIn
                  </a>
                </li>
              )}
              {github && (
                <li>
                  <a
                    href={github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-secondary hover:text-text-primary transition-colors flex items-center gap-2 group"
                  >
                    <Globe size={15} /> GitHub
                  </a>
                </li>
              )}
              {instagram && (
                <li>
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-secondary hover:text-text-primary transition-colors flex items-center gap-2 group"
                  >
                    <Share2 size={15} /> Instagram
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="text-[var(--color-accent-dark)] hover:underline flex items-center gap-2 pt-1 font-medium"
                  >
                    {email}
                  </a>
                </li>
              )}
              {!twitter && !linkedin && !github && !instagram && !email && (
                <li>
                  <Link
                    href="/contact"
                    className="text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5 group font-medium"
                  >
                    Start a Project
                    <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              )}
            </ul>
          </div>

        </div>
      </div>

      {/* GSAP Marquee */}
      <FooterMarquee />

      <div className="container-site grid grid-cols-1 md:grid-cols-3 items-center gap-4 text-sm text-text-muted">
        <p className="text-center md:text-left whitespace-nowrap">{copyright}</p>

        <div className="flex justify-center">
          <a
            href="https://services.rozanaupdates.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-1 border border-[var(--color-border-accent)] shadow-[0_2px_12px_rgba(201,169,110,0.14)] hover:border-[var(--color-accent)] hover:shadow-[0_4px_20px_rgba(201,169,110,0.28)] transition-all duration-300 whitespace-nowrap"
          >
            <span className="text-[10px] font-semibold tracking-[0.12em] uppercase text-text-muted">
              Powered by
            </span>
            <span className="text-[13px] font-bold tracking-tight text-text-primary group-hover:text-[var(--color-accent-dark)] transition-colors">
              Rozanaupdates
            </span>
            <ArrowRight
              size={13}
              className="text-[var(--color-accent-dark)] transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-end gap-4 sm:gap-6 whitespace-nowrap">
          <Link href="/privacy" className="hover:text-text-primary transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-text-primary transition-colors">Terms & Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
