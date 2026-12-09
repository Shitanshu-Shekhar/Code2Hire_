export function Logo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-sm' : 'text-[15px]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0 rounded-lg`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="c2h-logo-grad" x1="18" y1="48" x2="48" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#0B0E1A" stroke="#2E2C54" strokeWidth="2.5" />
        <rect x="39" y="13" width="13" height="10" rx="2" fill="#E2E8F0" />
        <path
          d="M43 13V11C43 10.45 43.45 10 44 10H47C47.55 10 48 10.45 48 11V13"
          stroke="#A78BFA"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M21 27L12.5 34L21 41"
          stroke="#CBD5E1"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M43 27L51.5 34L43 41"
          stroke="#CBD5E1"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24.5 27.5C25.5 23.8 28.8 22 32.5 22.5C36 23 38 25.8 36.5 29.2C34.8 33 27 36.5 24 44.5H37.5"
          stroke="url(#c2h-logo-grad)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M31.5 35.5L40.5 25.5" stroke="url(#c2h-logo-grad)" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M36 25.2H41V30.2"
          stroke="#A78BFA"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="leading-none">
        <span className={`font-bold tracking-tight text-ink ${textSize}`}>
          code<span className="text-indigo-500 dark:text-indigo-400">2</span>hire
        </span>
        {showTagline && (
          <span className="block text-[11px] text-ink-muted mt-0.5">
            Prepare Smart. Practice Better.
          </span>
        )}
      </div>
    </div>
  );
}
