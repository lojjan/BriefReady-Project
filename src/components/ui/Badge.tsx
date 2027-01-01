import React from 'react';

export type BadgeVariant =
  | 'neutral'
  | 'accent'
  | 'dark'
  | 'confirmed'
  | 'unclear'
  | 'missing';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F5F5F5] text-[#404040] border-[#E5E5E5]',
  accent: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  dark: 'bg-[#0A0A0A] text-white border-[#0A0A0A]',
  confirmed: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  unclear: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  missing: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
};

const dotColors: Record<BadgeVariant, string> = {
  neutral: 'bg-[#737373]',
  accent: 'bg-[#DC2626]',
  dark: 'bg-white',
  confirmed: 'bg-[#16A34A]',
  unclear: 'bg-[#D97706]',
  missing: 'bg-[#DC2626]',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  dot = false,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-4 tracking-[0.01em] whitespace-nowrap ${variantStyles[variant]} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColors[variant]}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
};
