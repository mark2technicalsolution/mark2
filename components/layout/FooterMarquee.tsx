"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const DEFAULT_MARQUEE_ITEMS = [
  "DIGITAL EXCELLENCE",
  "SCALABLE ARCHITECTURE",
  "PREMIUM DESIGN",
  "AI AUTOMATION",
];

export function FooterMarquee({ items }: { items?: string[] }) {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const displayItems =
    Array.isArray(items) && items.length > 0 ? items : DEFAULT_MARQUEE_ITEMS;

  useEffect(() => {
    if (!marqueeRef.current || displayItems.length === 0) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const marqueeContent = marqueeRef.current?.firstElementChild as HTMLElement | null;
      if (!marqueeContent) return;

      // Clone for seamless loop if not already cloned
      if (marqueeRef.current && marqueeRef.current.children.length === 1) {
        const clone = marqueeContent.cloneNode(true);
        marqueeRef.current.appendChild(clone);
      }

      gsap.to(marqueeRef.current!.children, {
        xPercent: -100,
        repeat: -1,
        duration: Math.max(14, displayItems.length * 5),
        ease: "linear",
      });
    }, marqueeRef);

    return () => ctx.revert();
  }, [displayItems]);

  if (displayItems.length === 0) return null;

  return (
    <div className="w-full border-y border-[var(--color-border)] py-3 sm:py-4 mb-8 relative flex overflow-hidden whitespace-nowrap bg-surface-2">
      <div ref={marqueeRef} className="flex">
        <div className="flex items-center gap-6 sm:gap-12 px-4 sm:px-6">
          {displayItems.map((text, idx) => (
            <div key={`${text}-${idx}`} className="flex items-center gap-6 sm:gap-12">
              <span className="text-display-md font-display italic text-text-primary/20">
                {text}
              </span>
              <span className="text-xl text-text-primary/10">✦</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
