import React from 'react';

interface PamakerLogoProps {
  variant?: 'light' | 'dark';
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PamakerLogo: React.FC<PamakerLogoProps> = ({
  variant = 'light',
  showSubtitle = false,
  size = 'md',
  className = '',
}) => {
  const isDark = variant === 'dark';

  const iconSizeClass =
    size === 'sm'
      ? 'w-8 h-8'
      : size === 'lg'
      ? 'w-11 h-11'
      : 'w-9 h-9 sm:w-10 sm:h-10';

  const wordmarkSizeClass =
    size === 'sm'
      ? 'text-base'
      : size === 'lg'
      ? 'text-xl sm:text-2xl'
      : 'text-base sm:text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${iconSizeClass} shrink-0`}
      >
        {/* Crisp Warm Ivory / Forest Backdrop inside Gold Ring */}
        <circle
          cx="24"
          cy="24"
          r="21"
          fill={isDark ? '#14452B' : '#FAF9F6'}
          stroke="#C89B3C"
          strokeWidth="2.5"
        />
        {/* Subtle Inner Gold Hairline Ring */}
        <circle
          cx="24"
          cy="24"
          r="17.8"
          stroke="#C89B3C"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />

        {/* Forest-Green Architectural Roofline */}
        <path
          d="M11.5 24.5L21 15.5L28.5 22.5"
          stroke={isDark ? '#FAF9F6' : '#1B5E3A'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23.5 17.8L29.5 12.8L37 20"
          stroke="#C89B3C"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Chimney & Structural Base */}
        <path
          d="M14.5 22.5V32.5H33.5V20.5"
          stroke={isDark ? '#FAF9F6' : '#1B5E3A'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Architectural Window Pane */}
        <rect
          x="19.5"
          y="22.5"
          width="4.5"
          height="4.5"
          rx="0.6"
          fill="#C89B3C"
        />

        {/* Foliage & Botanical Canopy Motif */}
        <path
          d="M13.5 32.5C15.5 28.5 19.5 27.5 23 30.2C25.5 27 30.8 26.5 34.5 32.5"
          stroke={isDark ? '#8FD4AC' : '#14452B'}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M26 30.5C27.2 26.8 30.5 24.5 33.8 25.2C32.8 28.2 30.2 30.4 26 30.5Z"
          fill={isDark ? '#8FD4AC' : '#1B5E3A'}
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial font-bold tracking-[0.14em] uppercase ${wordmarkSizeClass} ${
            isDark ? 'text-white' : 'text-[#14452B]'
          }`}
        >
          PAMAKER
        </span>
        <span
          className={`text-[9px] sm:text-[10px] font-sans font-semibold tracking-[0.12em] uppercase mt-0.5 ${
            isDark ? 'text-[#D9B45B]' : 'text-[#1B5E3A]'
          }`}
        >
          {showSubtitle ? 'Homes & Properties Kenya' : 'Homes & Properties'}
        </span>
      </span>
    </span>
  );
};
