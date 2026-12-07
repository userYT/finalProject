// The Fika mark. Colours come from the design tokens.
export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="var(--brand)" />
      <circle cx="10" cy="12" r="2" fill="#f6f4ef" />
      <circle cx="18" cy="12" r="2" fill="#f6f4ef" />
      <path d="M8 18 C8 14, 20 14, 20 18" stroke="#f6f4ef" strokeWidth="1.5" fill="none" />
      <line x1="10" y1="8" x2="10" y2="6" stroke="#f6f4ef" strokeWidth="1.5" />
      <line x1="18" y1="8" x2="18" y2="6" stroke="#f6f4ef" strokeWidth="1.5" />
    </svg>
  );
}
