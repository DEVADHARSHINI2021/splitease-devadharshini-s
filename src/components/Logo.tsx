import { useState } from 'react';

interface LogoProps {
  size?: number;
  className?: string;
  /** wordmark next to the mark; footer uses it too */
  showWordmark?: boolean;
}

/**
 * Site logo: /logo.jpeg with a fallback to the original orange mark if the
 * image is missing or fails to load. The mark always renders (rounded orange
 * tile), so the footer never shows a blank white block.
 */
export function Logo({ size = 32, className, showWordmark = true }: LogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <span
        className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-gradient-to-br from-brand-600 to-brand-400"
        style={{ width: size, height: size }}
      >
        {!imgFailed ? (
          <img
            src="/logo.jpeg"
            alt=""
            width={size}
            height={size}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <FallbackMark size={size} />
        )}
      </span>
      {showWordmark && (
        <span className="text-lg font-extrabold tracking-tight text-ink dark:text-ink-inverse">
          Split<span className="text-brand-600 dark:text-brand-400">Easy</span>
        </span>
      )}
    </span>
  );
}

function FallbackMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <g
        stroke="#FFFFFF"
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
