import type { ReactNode, HTMLAttributes } from 'react';

type Tone = 'indigo' | 'green' | 'blue' | 'amber' | 'red';

const ICON_TONE: Record<Tone, string> = {
  indigo: 'bg-indigo-100 text-indigo-600',
  green:  'bg-green-100 text-green-600',
  blue:   'bg-blue-100 text-blue-600',
  amber:  'bg-amber-100 text-amber-600',
  red:    'bg-red-100 text-red-600',
};

interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  delta?: string;
  deltaDirection?: 'up' | 'down';
  period?: string;
  icon?: ReactNode;
  tone?: Tone;
}

export function StatCard({ label, value, delta, deltaDirection, period = 'vs last 30 days', icon, tone = 'indigo', className = '', ...rest }: StatCardProps) {
  const dir = deltaDirection || (typeof delta === 'string' && delta.trim().startsWith('-') ? 'down' : 'up');
  const deltaClass = dir === 'down' ? 'text-danger-text' : 'text-success-text';

  return (
    <div
      className={`bg-card border border-border-soft rounded-xl shadow-sm p-5 flex flex-col gap-3 ${className}`}
      {...rest}
    >
      <div className="flex items-center gap-2.5">
        {icon && (
          <span className={`w-[34px] h-[34px] rounded-lg shrink-0 inline-flex items-center justify-center ${ICON_TONE[tone]}`}>
            {icon}
          </span>
        )}
        <span className="text-sm font-medium text-muted">{label}</span>
      </div>
      <div className="font-bold text-2xl leading-tight text-strong tabular-nums tracking-tight">
        {value}
      </div>
      {(delta || period) && (
        <div className="flex items-center gap-2 text-xs leading-snug">
          {delta && <span className={`font-bold ${deltaClass}`}>{delta}</span>}
          {period && <span className="text-subtle">{period}</span>}
        </div>
      )}
    </div>
  );
}
