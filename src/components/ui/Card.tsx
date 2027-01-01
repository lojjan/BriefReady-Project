import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  interactive = false,
}) => {
  const interactiveClasses = interactive
    ? 'transition-all duration-200 hover:border-[#D4D4D4] hover:shadow-[0_12px_30px_-12px_rgba(10,10,10,0.08)]'
    : '';

  return (
    <div
      className={`rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(10,10,10,0.04)] ${interactiveClasses} ${className}`}
    >
      {children}
    </div>
  );
};
