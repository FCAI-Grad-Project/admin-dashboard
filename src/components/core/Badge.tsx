import type { ReactNode, HTMLAttributes } from 'react';

type Tone = 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'primary' | 'brand';

const TONE: Record<Tone, string> = {
  neutral: 'bg-slate-100 text-[var(--slate-600)]',
  success: 'bg-success-soft text-success-text',
  danger:  'bg-danger-soft text-danger-text',
  warning: 'bg-warning-soft text-warning-text',
  info:    'bg-info-soft text-info-text',
  primary: 'bg-primary-soft text-primary-active',
  brand:   'bg-green-100 text-green-700',
};

const DOT_COLOR: Record<Tone, string> = {
  neutral: 'bg-slate-400',
  success: 'bg-success',
  danger:  'bg-danger',
  warning: 'bg-warning',
  info:    'bg-info',
  primary: 'bg-primary',
  brand:   'bg-green-600',
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  tone?: Tone;
  dot?: boolean;
  size?: 'sm' | 'md';
}

export function Badge({ children, tone = 'neutral', dot = false, size = 'md', className = '', ...rest }: BadgeProps) {
  const dims = size === 'sm' ? 'text-2xs h-[18px] px-2' : 'text-xs h-[22px] px-[10px]';
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 font-semibold font-sans leading-none tracking-[0.01em] rounded-full whitespace-nowrap',
        dims,
        TONE[tone],
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_COLOR[tone]}`} />}
      {children}
    </span>
  );
}
