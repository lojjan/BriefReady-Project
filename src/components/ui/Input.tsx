import React from 'react';

interface BaseFieldProps {
  label: string;
  id: string;
  error?: string;
  hint?: string;
}

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'>,
    BaseFieldProps {}

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>,
    BaseFieldProps {}

const fieldBaseClass =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20';

export const Input: React.FC<InputProps> = ({
  label,
  id,
  error,
  hint,
  className = '',
  ...props
}) => {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#171717]"
      >
        {label}
      </label>
      <input
        id={id}
        className={`${fieldBaseClass} ${
          error
            ? 'border-[#DC2626] focus:border-[#DC2626]'
            : 'border-[#E5E5E5] hover:border-[#D4D4D4] focus:border-[#DC2626]'
        } ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-[#DC2626]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-[#737373]">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export const Textarea: React.FC<TextareaProps> = ({
  label,
  id,
  error,
  hint,
  className = '',
  ...props
}) => {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#171717]"
      >
        {label}
      </label>
      <textarea
        id={id}
        className={`${fieldBaseClass} resize-y ${
          error
            ? 'border-[#DC2626] focus:border-[#DC2626]'
            : 'border-[#E5E5E5] hover:border-[#D4D4D4] focus:border-[#DC2626]'
        } ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-[#DC2626]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-[#737373]">
          {hint}
        </p>
      ) : null}
    </div>
  );
};
