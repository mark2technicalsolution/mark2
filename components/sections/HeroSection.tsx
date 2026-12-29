"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";

import { useCountUp } from "@/hooks/useCountUp";
import { Button } from "@/components/ui/Button";
import { Parallax } from "@/components/ui/Parallax";

// Dynamically import the 3D scene so it doesn't block initial render or SSR
const Scene = dynamic(
  () => import("@/components/3d/Scene").then((mod) => ({ default: mod.Scene })),
  { ssr: false }
);

function DeferredScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const enable = () => setReady(true);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(enable, { timeout: 400 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(enable, 150);
    return () => window.clearTimeout(timer);
  }, []);

  return ready ? <Scene /> : null;
}

function Stat({ label, value, suffix, index: _index }: { label: string; value: number; suffix: string, index: number }) {
  const { ref, displayValue } = useCountUp({ end: value, duration: 2000 });

  return (
    <div className="stat-item flex flex-col gap-1">
      <div ref={ref} className="text-display-md font-bold text-text-primary font-display">
        {displayValue}{suffix}
      </div>
      <div className="text-[var(--text-body-sm)] text-text-muted font-medium">
        {label}
      </div>
    </div>
  );
}

interface HeroSectionProps {
  settingsData?: any;
}

export function HeroSection({ settingsData }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);

  const badgeText = settingsData?.hero?.badge || "Digital Product Agency";
  const headlineText = settingsData?.hero?.headline || "Engineering The Future.";
  const subheadlineText = settingsData?.hero?.subheadline || settingsData?.description || "We engineer ultra-premium web applications, mobile platforms, and AI systems for ambitious luxury brands and high-growth startups.";
  const ctaPrimaryText = settingsData?.hero?.ctaPrimaryText || "Start Your Project";
  const ctaPrimaryHref = settingsData?.hero?.ctaPrimaryHref || "/contact";
  const ctaSecondaryText = settingsData?.hero?.ctaSecondaryText || "View Our Work";
  const ctaSecondaryHref = settingsData?.hero?.ctaSecondaryHref || "/portfolio";
  const heroStats = Array.isArray(settingsData?.stats) ? settingsData.stats : [];
  


  return (
    <section 
      ref={sectionRef} 
      className="relative min-h-screen flex items-center pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 overflow-hidden border-b border-[var(--color-border)]"
    >
      {/* Background Parallax Elements */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        <Parallax speed={0.5} className="absolute top-1/4 -left-1/4 w-[50vw] h-[50vw] max-w-[800px] max-h-[800px] rounded-full bg-gradient-to-tr from-[var(--color-accent)]/5 to-transparent blur-[120px]" />
        <Parallax speed={0.2} className="absolute bottom-1/4 -right-1/4 w-[40vw] h-[40vw] max-w-[600px] max-h-[600px] rounded-full bg-gradient-to-bl from-blue-500/5 to-transparent blur-[100px]" />
      </div>

      {/* Lightweight 3D scene — renders only here, not globally */}
      <DeferredScene />

      <Parallax speed={1.1} className="container-site relative z-10 w-full flex flex-col items-center text-center">
        <div className="max-w-4xl w-full relative px-2 sm:px-6 py-4">
          {/* Soft radial veil ensures crisp readability over the 3D scene while letting the monogram peek through */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[115%] -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.82)_0%,rgba(255,255,255,0.48)_48%,transparent_76%)]"
          />
          
          <div ref={badgeRef} className="mb-4 sm:mb-7 inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full border border-[var(--color-border)] bg-white/85 backdrop-blur-md shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6D3AF5] opacity-70"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0B3B2E]"></span>
            </span>
            <span className="text-[11px] sm:text-xs uppercase tracking-widest text-text-secondary font-medium">{badgeText}</span>
          </div>

          <h1 
            ref={headlineRef}
            className="font-display text-[clamp(2.25rem,6.5vw,7.5rem)] text-text-primary tracking-tight mb-6 sm:mb-8 leading-[1.04] break-words drop-shadow-[0_1px_16px_rgba(255,255,255,0.9)]"
          >
            {headlineText.includes(".") ? (
              <>
                {headlineText.split(".")[0]} <br />
                <span className="text-[#0B3B2E] italic font-light">{headlineText.split(".")[1] || "."}</span>
              </>
            ) : (
              headlineText
            )}
          </h1>
          
          <p 
            ref={copyRef}
            className="text-base sm:text-lg md:text-xl text-[#3A3A3A] max-w-2xl mx-auto mb-8 sm:mb-10 md:mb-12 font-normal leading-relaxed px-2"
          >
            {subheadlineText}
          </p>
          
          <div 
            ref={buttonsRef}
            className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-10 md:mb-12 w-full"
          >
            <Button size="lg" href={ctaPrimaryHref} className="rounded-full px-6 sm:px-8 bg-[#0B3B2E] text-white hover:bg-[#0F4D3C] w-full sm:w-auto shadow-sm">
              {ctaPrimaryText}
            </Button>
            <Button size="lg" variant="outline" href={ctaSecondaryHref} className="rounded-full px-6 sm:px-8 border-[var(--color-border-hover)] bg-white/85 backdrop-blur-sm hover:bg-surface-2 w-full sm:w-auto shadow-xs">
              {ctaSecondaryText}
            </Button>
          </div>
          
          {/* Stats */}
          {heroStats.length > 0 && (
            <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 pt-6 sm:pt-8 border-t border-[var(--color-border)] w-full">
              {heroStats.map((stat: any, i: number) => (
                <Stat 
                  key={stat._id || stat.id || i} 
                  index={i} 
                  label={stat.label}
                  value={typeof stat.value === "number" ? stat.value : Number(stat.value) || 0}
                  suffix={stat.suffix || "+"}
                />
              ))}
            </div>
          )}
        </div>
      </Parallax>
    </section>
  );
}


