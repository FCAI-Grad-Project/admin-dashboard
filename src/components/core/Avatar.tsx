import type { HTMLAttributes } from 'react';

function hashHue(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
  return h;
}

type Status = 'online' | 'away' | 'offline' | 'suspended';

const STATUS_COLOR: Record<Status, string> = {
  online:    'bg-success',
  away:      'bg-warning',
  offline:   'bg-slate-400',
  suspended: 'bg-danger',
};

interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  src?: string;
  name?: string;
  size?: number;
  status?: Status;
}

export function Avatar({ src, name = '', size = 36, status, className = '', ...rest }: AvatarProps) {
  const initials = name.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  const hue = hashHue(name || 'FitBite');

  return (
    <span className={`relative inline-flex shrink-0 ${className}`} {...rest}>
      <span
        className="rounded-full overflow-hidden inline-flex items-center justify-center border border-border-soft font-bold font-sans"
        style={{
          width: size, height: size,
          background: src ? 'var(--slate-100)' : `hsl(${hue} 52% 92%)`,
          color: `hsl(${hue} 45% 38%)`,
          fontSize: Math.round(size * 0.38),
        }}
      >
        {src ? <img src={src} alt={name} className="w-full h-full object-cover" /> : initials}
      </span>
      {status && (
        <span
          className={`absolute -right-px -bottom-px rounded-full border-2 border-card ${STATUS_COLOR[status]}`}
          style={{ width: Math.max(8, size * 0.28), height: Math.max(8, size * 0.28) }}
        />
      )}
    </span>
  );
}
