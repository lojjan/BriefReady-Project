import React from 'react';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) => {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-2xl ${alignment} ${className}`}>
      <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl leading-[1.12]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-[#525252] sm:text-[17px]">
          {description}
        </p>
      )}
    </div>
  );
};
