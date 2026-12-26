import { useId } from 'react';

const SIZE_MAP = {
  sm: 'w-7 h-7',
  md: 'w-8 h-8',
  lg: 'w-10 h-10',
};

function EmblemSvg({ gradC, gradFold, gradCap, className = '', isDarkVariant = false }) {
  const capFill = isDarkVariant ? `url(#${gradCap})` : '#0A192F';
  const bracketStroke = isDarkVariant ? '#FFFFFF' : '#0A192F';

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradC} x1="16" y1="24" x2="74" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="48%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={gradFold} x1="36" y1="74" x2="80" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        {isDarkVariant && (
          <linearGradient id={gradCap} x1="28" y1="12" x2="82" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        )}
      </defs>

      {/* Main Ribbon C Shape */}
      <path
        d="M 68 38 C 60 32, 42 30, 32 39 C 24 46, 24 64, 34 71 C 43 77, 64 76, 80 71 L 70 84 C 54 91, 28 89, 17 76 C 7 63, 7 42, 19 30 C 31 18, 56 18, 72 28 Z"
        fill={`url(#${gradC})`}
      />

      {/* Subtle Ribbon Fold Accent at Bottom Right of C */}
      <path
        d="M 34 71 C 45 77, 64 76, 80 71 L 70 84 C 58 88, 43 87, 33 81 C 38 77, 42 74, 34 71 Z"
        fill={`url(#${gradFold})`}
        opacity="0.92"
      />

      {/* Tilted Graduation Cap */}
      <g transform="rotate(8 55 24)">
        {/* Mortarboard top */}
        <path d="M 27 21 L 55 10 L 84 21 L 55 32 Z" fill={capFill} />
        {/* Cap crown */}
        <path
          d="M 37 26 L 37 35 C 37 35, 46 40, 55 40 C 64 40, 72 35, 72 35 L 72 26 L 55 33 Z"
          fill={capFill}
        />
        {/* Tassel cord & drop */}
        <path
          d="M 79 23 L 79 38"
          stroke={capFill}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M 79 37 L 76 44 L 82 44 Z"
          fill={capFill}
        />
      </g>

      {/* Code Brackets </> inside C */}
      <path
        d="M 45 48 L 37.5 55.5 L 45 63"
        stroke={bracketStroke}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 55 47 L 49.5 64"
        stroke={bracketStroke}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M 60 48 L 67.5 55.5 L 60 63"
        stroke={bracketStroke}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogoMark({ size = 'md', className = '' }) {
  const iconSize = SIZE_MAP[size] || SIZE_MAP.md;
  const uid = useId().replace(/:/g, '');

  return (
    <>
      <EmblemSvg
        gradC={`c2h-c-light-${uid}`}
        gradFold={`c2h-fold-light-${uid}`}
        gradCap={`c2h-cap-light-${uid}`}
        isDarkVariant={false}
        className={`${iconSize} shrink-0 dark:hidden ${className}`}
      />
      <EmblemSvg
        gradC={`c2h-c-dark-${uid}`}
        gradFold={`c2h-fold-dark-${uid}`}
        gradCap={`c2h-cap-dark-${uid}`}
        isDarkVariant={true}
        className={`${iconSize} shrink-0 hidden dark:block ${className}`}
      />
    </>
  );
}

export function Logo({ size = 'md', showTagline = false, iconOnly = false }) {
  const textSize = size === 'sm' ? 'text-[15px]' : size === 'lg' ? 'text-lg' : 'text-[17px]';

  if (iconOnly) {
    return (
      <div className="inline-flex items-center justify-center select-none" aria-label="Code2Hire">
        <LogoMark size={size} />
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <LogoMark size={size} />

      <div className="leading-none">
        <span className={`font-bold tracking-tight text-[#0A192F] dark:text-[#FFFFFF] ${textSize}`}>
          Code<span className="text-[#1D63ED] dark:text-[#2563EB]">2</span>Hire
        </span>
        {showTagline && (
          <span className="flex items-center gap-1.5 text-[10px] font-medium text-ink-muted mt-1">
            <span>Prepare</span>
            <span className="text-[#2563EB]">•</span>
            <span>Practice</span>
            <span className="text-[#2563EB]">•</span>
            <span>Get Hired</span>
          </span>
        )}
      </div>
    </div>
  );
}
