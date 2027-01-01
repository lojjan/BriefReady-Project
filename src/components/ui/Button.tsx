import React from 'react';

export type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const baseClasses =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#DC2626] text-white shadow-[0_1px_2px_rgba(220,38,38,0.28),0_6px_16px_-6px_rgba(220,38,38,0.45)] hover:bg-[#B91C1C] active:bg-[#991B1B]',
  dark: 'bg-[#0A0A0A] text-white shadow-[0_1px_2px_rgba(10,10,10,0.2)] hover:bg-[#262626] active:bg-[#171717]',
  secondary:
    'bg-white text-[#0A0A0A] border border-[#D4D4D4] shadow-[0_1px_2px_rgba(10,10,10,0.04)] hover:border-[#A3A3A3] hover:bg-[#FAFAFA] active:bg-[#F5F5F5]',
  ghost:
    'bg-transparent text-[#404040] hover:text-[#0A0A0A] hover:bg-[#F5F5F5] active:bg-[#E5E5E5]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-[15px]',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${
    fullWidth ? 'w-full' : ''
  } ${className}`;
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    />
  );
};
