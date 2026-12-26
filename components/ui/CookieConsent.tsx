"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user already consented
    const consent = localStorage.getItem("mark_cookie_consent");
    if (!consent) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("mark_cookie_consent", "all");
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem("mark_cookie_consent", "essential");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Cookie consent banner"
      className="fixed bottom-3 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:max-w-2xl z-40 px-4 py-3 rounded-2xl bg-surface-1/95 backdrop-blur-md border border-[var(--color-border)] shadow-lg flex flex-col sm:flex-row sm:items-center gap-3"
    >
      <div className="flex items-start gap-2.5 flex-1 min-w-0">
        <div className="w-7 h-7 rounded-lg bg-[var(--color-accent)]/15 text-[var(--color-accent-dark)] flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck size={15} />
        </div>
        <p className="text-xs text-text-secondary leading-relaxed">
          We use essential cookies to keep this site secure. See our{" "}
          <Link href="/privacy" className="text-text-primary underline hover:text-[var(--color-accent-dark)] transition-colors">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="text-text-primary underline hover:text-[var(--color-accent-dark)] transition-colors">
            Terms
          </Link>
          .
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleAccept}
          className="py-1.5 px-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={handleDecline}
          className="py-1.5 px-3 rounded-xl bg-surface-2 hover:bg-surface-3 border border-[var(--color-border)] text-text-secondary hover:text-text-primary text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={handleDecline}
          aria-label="Dismiss cookie notice"
          className="text-text-muted hover:text-text-primary transition-colors p-1 rounded-md cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>
    </aside>
  );
}
