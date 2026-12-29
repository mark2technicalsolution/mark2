import { useId } from "react";

interface NexmoolMarkProps {
  className?: string;
}

/**
 * Geometric NM folded-ribbon monogram matching the Nexmool brand identity.
 * Deep forest green with a smooth green-to-purple fading diagonal ribbon.
 */
export function NexmoolMark({ className = "h-12 w-auto" }: NexmoolMarkProps) {
  const legGradId = useId();
  const diagGradId = useId();

  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Nexmool Mark"
      className={className}
    >
      <defs>
        <linearGradient
          id={legGradId}
          x1="40"
          y1="12"
          x2="26"
          y2="128"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#082D23" />
          <stop offset="55%" stopColor="#0B3B2E" />
          <stop offset="100%" stopColor="#1B6B53" />
        </linearGradient>

        <linearGradient
          id={diagGradId}
          x1="54"
          y1="12"
          x2="178"
          y2="128"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0B3B2E" />
          <stop offset="35%" stopColor="#155745" />
          <stop offset="58%" stopColor="#4C4A8A" />
          <stop offset="82%" stopColor="#6D3AF5" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>

      {/* Inner dark-green shadow triangle */}
      <path d="M52 128L104 72L76 42L52 128Z" fill="#06281F" />

      {/* Left slanted leg */}
      <path d="M12 128L54 12H86L48 128H12Z" fill={`url(#${legGradId})`} />

      {/* Right chevron + vertical stem (single sharp silhouette) */}
      <path
        d="M124 62L172 12H208V128H176V48L142 82L124 62Z"
        fill="#0B3B2E"
      />

      {/* Main diagonal bridge fading dark green -> purple */}
      <path d="M54 12H92L184 128H146L54 12Z" fill={`url(#${diagGradId})`} />
    </svg>
  );
}
