import type { ReactNode, ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const SIZE: Record<Size, string> = {
  sm: 'h-8 px-3 text-sm rounded-md gap-1.5',
  md: 'h-10 px-4 text-base rounded-md gap-2',
  lg: 'h-12 px-[22px] text-md rounded-xl gap-2',
};

const VARIANT: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary border border-transparent shadow-xs hover:bg-primary-hover active:bg-primary-active',
  secondary: 'bg-white text-body border border-border shadow-xs hover:bg-hover active:bg-slate-100',
  soft: 'bg-primary-soft text-primary-active border border-transparent hover:bg-primary-soft-hover active:bg-indigo-200',
  ghost: 'bg-transparent text-body border border-transparent hover:bg-hover active:bg-slate-100',
  danger: 'bg-danger text-white border border-transparent shadow-xs hover:bg-red-600 active:bg-red-600',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  children, variant = 'primary', size = 'md', iconLeft, iconRight,
  fullWidth = false, disabled = false, type = 'button', className = '', ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        'inline-flex items-center justify-center font-semibold font-sans leading-none whitespace-nowrap',
        'transition-colors duration-[120ms]',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        SIZE[size],
        VARIANT[variant],
        fullWidth ? 'flex w-full' : '',
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    >
      {iconLeft && <span className="inline-flex shrink-0">{iconLeft}</span>}
      {children}
      {iconRight && <span className="inline-flex shrink-0">{iconRight}</span>}
    </button>
  );
}
