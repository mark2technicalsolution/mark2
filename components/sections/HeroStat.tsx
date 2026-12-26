"use client";

import { useCountUp } from "@/hooks/useCountUp";

export function HeroStat({ label, value, suffix }: { label: string; value: number; suffix: string }) {
  const { ref, displayValue } = useCountUp({ end: value, suffix });
  return (
    <div>
      <dt className="text-sm text-text-secondary">{label}</dt>
      <dd className="font-display text-4xl"><div ref={ref}>{displayValue}</div></dd>
    </div>
  );
}
