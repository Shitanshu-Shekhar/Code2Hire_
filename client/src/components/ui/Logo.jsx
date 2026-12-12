export function Logo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-sm' : 'text-[15px]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Light mode blue badge emblem (untouched) */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0 rounded-lg dark:hidden`}
        aria-hidden="true"
      >
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#2563EB" />
        <rect x="39" y="13" width="13" height="10" rx="2" fill="#FFFFFF" fillOpacity="0.95" />
        <path
          d="M43 13V11C43 10.45 43.45 10 44 10H47C47.55 10 48 10.45 48 11V13"
          stroke="#DBEAFE"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M21 27L12.5 34L21 41"
          stroke="#DBEAFE"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M43 27L51.5 34L43 41"
          stroke="#DBEAFE"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24.5 27.5C25.5 23.8 28.8 22 32.5 22.5C36 23 38 25.8 36.5 29.2C34.8 33 27 36.5 24 44.5H37.5"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M31.5 35.5L40.5 25.5" stroke="#93C5FD" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M36 25.2H41V30.2"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Dark mode sleek minimal monochrome charcoal emblem */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0 rounded-lg hidden dark:block`}
        aria-hidden="true"
      >
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#191A1C" stroke="#292A2D" strokeWidth="2.5" />
        <rect x="39" y="13" width="13" height="10" rx="2" fill="#E5E5E5" />
        <path
          d="M43 13V11C43 10.45 43.45 10 44 10H47C47.55 10 48 10.45 48 11V13"
          stroke="#A1A1AA"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M21 27L12.5 34L21 41"
          stroke="#A1A1AA"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M43 27L51.5 34L43 41"
          stroke="#A1A1AA"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24.5 27.5C25.5 23.8 28.8 22 32.5 22.5C36 23 38 25.8 36.5 29.2C34.8 33 27 36.5 24 44.5H37.5"
          stroke="#F5F5F5"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M31.5 35.5L40.5 25.5" stroke="#D6B45A" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M36 25.2H41V30.2"
          stroke="#F5F5F5"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="leading-none">
        <span className={`font-bold tracking-tight text-ink ${textSize}`}>
          code<span className="text-accent">2</span>hire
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
