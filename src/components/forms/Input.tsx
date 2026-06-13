import { useId } from 'react';
import type { ReactNode, InputHTMLAttributes } from 'react';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  iconLeft?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  wrapClassName?: string;
}

export function Input({ label, hint, error, iconLeft, size = 'md', id, wrapClassName, disabled, className, ...rest }: InputProps) {
  const autoId = useId();
  const inputId = id || autoId;
  const h = size === 'sm' ? 'h-9' : size === 'lg' ? 'h-12' : 'h-10';
  const borderClass = error ? 'border-danger' : 'border-border';
  const focusClass = error
    ? 'focus-within:border-danger focus-within:shadow-focus'
    : 'focus-within:border-primary focus-within:shadow-focus';

  return (
    <div className={`flex flex-col gap-1.5 ${wrapClassName ?? ''}`}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold leading-snug text-strong">
          {label}
        </label>
      )}
      <div className={[
        'flex items-center gap-2 px-3',
        h,
        disabled ? 'bg-sunken' : 'bg-white',
        'border rounded-md transition-[border-color,box-shadow] duration-[120ms]',
        borderClass, focusClass,
      ].join(' ')}>
        {iconLeft && <span className="inline-flex text-subtle shrink-0">{iconLeft}</span>}
        <input
          id={inputId}
          disabled={disabled}
          className={`flex-1 min-w-0 h-full border-none outline-none bg-transparent text-base text-strong placeholder:text-subtle ${className ?? ''}`}
          {...rest}
        />
      </div>
      {(hint || error) && (
        <span className={`text-xs leading-snug ${error ? 'text-danger-text' : 'text-muted'}`}>
          {error || hint}
        </span>
      )}
    </div>
  );
}
