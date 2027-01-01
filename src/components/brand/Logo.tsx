import React from 'react';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'light',
  size = 'md',
  className = '',
}) => {
  const isDarkSurface = variant === 'dark';
  const markSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-[17px]' : 'text-[19px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={`${markSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={isDarkSurface ? '#FFFFFF' : '#0A0A0A'}
        />
        <path
          d="M9 8.5C9 7.67157 9.67157 7 10.5 7H18.5L23 11.5V23.5C23 24.3284 22.3284 25 21.5 25H10.5C9.67157 25 9 24.3284 9 23.5V8.5Z"
          fill={isDarkSurface ? '#0A0A0A' : '#FFFFFF'}
        />
        <path d="M18.5 7V11.5H23" fill="#FCA5A5" />
        <rect
          x="12"
          y="13.5"
          width="8"
          height="1.8"
          rx="0.9"
          fill={isDarkSurface ? '#FFFFFF' : '#0A0A0A'}
        />
        <rect
          x="12"
          y="17"
          width="5"
          height="1.8"
          rx="0.9"
          fill={isDarkSurface ? '#FFFFFF' : '#0A0A0A'}
        />
        <circle cx="20" cy="20.5" r="2.75" fill="#DC2626" />
      </svg>
      <span
        className={`${textSize} font-bold tracking-[-0.03em] leading-none ${
          isDarkSurface ? 'text-white' : 'text-[#0A0A0A]'
        }`}
      >
        Brief<span className="text-[#DC2626]">Ready</span>
      </span>
    </span>
  );
};
