import type { ReactNode, HTMLAttributes, CSSProperties } from 'react';

const PAD: Record<string, string> = {
  none: '',
  sm:   'p-4',
  md:   'p-5',
  lg:   'p-6',
};

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

export function Card({ children, padding = 'md', interactive = false, className = '', ...rest }: CardProps) {
  return (
    <div
      className={[
        'bg-card border border-border-soft rounded-xl shadow-sm',
        PAD[padding] ?? 'p-5',
        interactive ? 'cursor-pointer transition-all duration-[180ms] hover:shadow-md hover:-translate-y-0.5' : '',
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  style?: CSSProperties;
  className?: string;
}

export function CardHeader({ title, subtitle, action, className = '' }: CardHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 ${className}`}>
      <div>
        <h3 className="font-semibold text-lg leading-snug text-strong">{title}</h3>
        {subtitle && <p className="text-xs leading-snug text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
