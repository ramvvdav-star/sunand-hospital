export function BrandLogo({
  size = 40,
  variant = 'default',
  layout = 'compact',
  showTagline = false,
  hideTaglineOnMobile = false,
  className = '',
}: {
  size?: number;
  variant?: 'default' | 'light';
  layout?: 'horizontal' | 'compact';
  showTagline?: boolean;
  hideTaglineOnMobile?: boolean;
  className?: string;
}) {
  const isLight = variant === 'light';
  const markBg = isLight ? 'rgba(255, 255, 255, 0.12)' : '#12365B';
  const ringStroke = isLight ? 'rgba(255, 255, 255, 0.22)' : 'rgba(214, 181, 109, 0.45)';
  const horizonGold = '#D6B56D';
  const medicalTeal = '#16A6A1';
  const primaryWord = isLight ? '#FFFFFF' : '#12365B';
  const secondaryWord = isLight ? '#C6DCEB' : '#2878B9';
  const taglineColor = isLight ? '#9BB5CE' : '#55687F';

  const emblem = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="16" fill={markBg} />
      <rect x="2" y="2" width="60" height="60" rx="14" stroke={ringStroke} strokeWidth="1.5" />
      {/* Subtle radiant horizon arc honouring Sunand */}
      <path
        d="M15 44C15 34.611 22.611 27 32 27C41.389 27 49 34.611 49 44"
        stroke={horizonGold}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line x1="15" y1="44" x2="49" y2="44" stroke={horizonGold} strokeWidth="1.75" strokeLinecap="round" strokeOpacity="0.65" />
      {/* Precision clinical cross */}
      <rect x="29.5" y="15" width="5" height="24" rx="2.5" fill={medicalTeal} />
      <rect x="20" y="24.5" width="24" height="5" rx="2.5" fill="#FFFFFF" />
      <circle cx="32" cy="27" r="2.2" fill={medicalTeal} />
    </svg>
  );

  if (layout === 'compact') {
    return <span className={`inline-flex items-center ${className}`}>{emblem}</span>;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 min-w-0 ${className}`}>
      {emblem}
      <div className="min-w-0 leading-none">
        <div className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span
            className="font-bold tracking-tight text-base sm:text-lg"
            style={{ fontFamily: 'var(--font-display)', color: primaryWord }}
          >
            SUNAND
          </span>
          <span
            className="font-semibold tracking-[0.14em] uppercase text-[10px] sm:text-xs"
            style={{ fontFamily: 'var(--font-display)', color: secondaryWord }}
          >
            HOSPITAL
          </span>
        </div>
        {showTagline && (
          <p
            className={`text-[11px] font-medium mt-1 truncate ${hideTaglineOnMobile ? 'hidden sm:block' : ''}`}
            style={{ color: taglineColor }}
          >
            Care That Puts You First.
          </p>
        )}
      </div>
    </div>
  );
}
