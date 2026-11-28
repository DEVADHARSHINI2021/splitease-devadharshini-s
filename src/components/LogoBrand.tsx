/** Solid brand-tile fallback logo mark for auth headers (no image dependency). */
export function LogoMarkFallback({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="32" height="32" rx="9" fill="#FFFFFF" opacity="0.15" />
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
