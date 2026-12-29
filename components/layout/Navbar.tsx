"use client";
import { SEO_CONFIG } from "@/lib/seo/config";


import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { MobileMenu } from "./MobileMenu";
import { NexmoolLogo } from "@/components/ui/NexmoolLogo";
import type { NavItem } from "@/lib/types";
import { motion } from "framer-motion";

const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Clients", href: "/clients" },
  { label: "Team", href: "/team" },
  { label: "Careers", href: "/careers" },
  { label: "Blog", href: "/blog" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="fixed top-2 sm:top-4 md:top-5 left-0 right-0 z-[var(--z-sticky)] flex justify-center pointer-events-none px-3 sm:px-4">
        <nav
          className={`
            pointer-events-auto flex items-center justify-between gap-3 xl:gap-5
            transition-all duration-500
            rounded-full border border-[var(--color-border)]
            backdrop-blur-xl bg-surface-1/85
            ${scrolled ? "py-2 px-4 sm:px-5 shadow-md w-full max-w-[1220px]" : "py-2.5 px-4 sm:px-6 shadow-xs w-full max-w-7xl"}
          `}
        >
          {/* Logo */}
          <Link
            href="/"
            aria-label={SEO_CONFIG.siteName}
            className="flex items-center gap-2 text-text-primary hover:opacity-80 transition-opacity z-10 py-1 shrink-0"
          >
            <NexmoolLogo className="h-[18px] sm:h-[20px] w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden xl:flex items-center gap-0.5 relative min-w-0">
            {navItems.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li key={item.href} className="relative shrink-0">
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 bg-surface-2 border border-[var(--color-border)] rounded-full shadow-xs"
                      initial={false}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Link
                    href={item.href}
                    className={`
                      relative z-10 block px-2.5 2xl:px-3 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap
                      transition-colors duration-200
                      ${isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"}
                    `}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Desktop CTA */}
          <div className="hidden xl:flex items-center shrink-0 z-10">
            <Link
              href="/contact"
              className="
                inline-flex items-center justify-center px-5 py-2
                text-[13px] font-medium text-white whitespace-nowrap shrink-0 rounded-full
                bg-[#111111] hover:bg-[#2A2A2A] transition-colors duration-200
                shadow-xs min-h-[38px]
              "
            >
              Start a Project
            </Link>
          </div>

          {/* Mobile / Tablet Menu Button - min 44x44px touch target */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors z-10 rounded-full focus:outline-none shrink-0"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>
      </header>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        items={navItems}
        currentPath={pathname}
      />
    </>
  );
}
