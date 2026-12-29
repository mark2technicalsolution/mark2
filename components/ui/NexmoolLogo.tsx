import { useId } from "react";

interface NexmoolLogoProps {
  className?: string;
}

/**
 * Geometric NEXMOOL wordmark in deep forest green with an X that smoothly
 * fades and merges between dark green and purple.
 */
export function NexmoolLogo({ className = "h-6 w-auto" }: NexmoolLogoProps) {
  const gradientId = useId();
  const darkGreen = "#0B3B2E";

  return (
    <svg
      viewBox="0 0 644 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Nexmool"
      className={className}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="176"
          y1="10"
          x2="256"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0B3B2E" />
          <stop offset="30%" stopColor="#124A3B" />
          <stop offset="52%" stopColor="#4B467F" />
          <stop offset="75%" stopColor="#6D3AF5" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>

      {/* N */}
      <path
        d="M8 86V10H23L60 64V10H75V86H60L23 32V86H8Z"
        fill={darkGreen}
      />

      {/* E */}
      <path
        d="M97 10H157V23H112V41H151V54H112V73H158V86H97V10Z"
        fill={darkGreen}
      />

      {/* X (half dark green, half purple, fading and merging) */}
      <path
        d="M176 10H194L216 37L238 10H256L225 48L256 86H238L216 59L194 86H176L207 48L176 10Z"
        fill={`url(#${gradientId})`}
      />

      {/* M */}
      <path
        d="M278 86V10H295L322 59L349 10H366V86H351V36L328 77H316L293 36V86H278Z"
        fill={darkGreen}
      />

      {/* O */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M427 9C405.461 9 388 26.4609 388 48C388 69.5391 405.461 87 427 87C448.539 87 466 69.5391 466 48C466 26.4609 448.539 9 427 9ZM427 22C412.641 22 401 33.6406 401 48C401 62.3594 412.641 74 427 74C441.359 74 453 62.3594 453 48C453 33.6406 441.359 22 427 22Z"
        fill={darkGreen}
      />

      {/* O */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M525 9C503.461 9 486 26.4609 486 48C486 69.5391 503.461 87 525 87C546.539 87 564 69.5391 564 48C564 26.4609 546.539 9 525 9ZM525 22C510.641 22 499 33.6406 499 48C499 62.3594 510.641 74 525 74C539.359 74 551 62.3594 551 48C551 33.6406 539.359 22 525 22Z"
        fill={darkGreen}
      />

      {/* L */}
      <path
        d="M586 10H601V73H638V86H586V10Z"
        fill={darkGreen}
      />
    </svg>
  );
}
