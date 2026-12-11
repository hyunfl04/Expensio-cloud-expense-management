import React from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  requiredMark?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      helperText,
      error,
      leftIcon,
      rightElement,
      requiredMark,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[13px] font-medium text-[#172B4D] flex items-center gap-1"
          >
            <span>{label}</span>
            {requiredMark && <span className="text-[#DC5252]">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 text-[#64748B] inline-flex">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-help` : undefined}
            className={cn(
              'h-11 w-full rounded-lg border bg-white px-3.5 text-[14px] text-[#172B4D] placeholder:text-[#94A3B8]',
              'transition-colors duration-150 focus:outline-none focus:ring-3',
              leftIcon && 'pl-10',
              rightElement && 'pr-10',
              error
                ? 'border-[#DC5252] focus:border-[#DC5252] focus:ring-[#DC5252]/15'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#2563EB] focus:ring-[#2563EB]/15',
              disabled && 'cursor-not-allowed bg-[#F8FAFC] text-[#94A3B8]',
              className
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3 inline-flex items-center">
              {rightElement}
            </div>
          )}
        </div>

        {error ? (
          <p id={`${inputId}-error`} className="text-[12px] font-medium text-[#DC5252]">
            {error}
          </p>
        ) : (
          helperText && (
            <p id={`${inputId}-help`} className="text-[12px] text-[#64748B]">
              {helperText}
            </p>
          )
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
