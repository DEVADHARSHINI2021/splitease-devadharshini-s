import { useId } from 'react';

interface LogoProps {
  /** "mono" inherits the current text color; "brand" uses the orange tile */
  variant?: 'brand' | 'mono';
  size?: number;
  className?: string;
}

export function LogoMark({ variant = 'brand', size = 32, className }: LogoProps) {
  const mono = variant === 'mono';
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {!mono && (
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C2410C" />
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
        </defs>
      )}
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="9"
        fill={mono ? 'currentColor' : `url(#${gradId})`}
      />
      <g
        stroke={mono ? '#FAF6F0' : '#FFFFFF'}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M16 23.5V16" />
        <path d="M16 16 10.2 10.2" />
        <path d="M16 16l5.8-5.8" />
        <path d="M10.2 15v-4.8H15" />
        <path d="M21.8 15v-4.8H17" />
      </g>
    </svg>
  );
}

export function Logo({ variant = 'brand', size = 32, className }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <LogoMark variant={variant} size={size} />
      <span className="text-lg font-extrabold tracking-tight text-ink dark:text-ink-inverse">
        Split<span className="text-brand-600 dark:text-brand-400">Easy</span>
      </span>
    </span>
  );
}
