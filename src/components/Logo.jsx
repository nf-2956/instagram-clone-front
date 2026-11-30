// Vibly brand mark: lime rounded square with a "V" stroke. Same shape as public/favicon.svg.
// `inverted` = dark square with a lime "V" (for use on lime backgrounds).
export const LogoMark = ({ size = 40, inverted = false, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <rect width="64" height="64" rx="18" className={inverted ? 'fill-primary-content' : 'fill-primary'} />
    <path
      d="M18 19 L32 47 L46 19"
      fill="none"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={inverted ? 'stroke-primary' : 'stroke-primary-content'}
    />
  </svg>
);

// Wordmark: mark + "vibly" in Outfit
const Logo = ({ size = 32, className = '' }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <LogoMark size={size} />
    <span className="font-bold tracking-tight" style={{ fontSize: size * 0.75 }}>
      vibly
    </span>
  </span>
);

export default Logo;
