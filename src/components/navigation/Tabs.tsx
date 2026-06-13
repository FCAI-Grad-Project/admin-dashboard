import { useState } from 'react';

interface Tab {
  key: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs?: Tab[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function Tabs({ tabs = [], value, defaultValue, onChange, className = '' }: TabsProps) {
  const isControlled = value !== undefined;
  const firstKey = tabs[0]?.key ?? '';
  const [internal, setInternal] = useState(defaultValue ?? firstKey);
  const active = isControlled ? value! : internal;

  const select = (v: string) => {
    if (!isControlled) setInternal(v);
    onChange?.(v);
  };

  return (
    <div className={`flex gap-1 border-b border-border ${className}`}>
      {tabs.map(t => {
        const on = t.key === active;
        return (
          <button
            key={t.key} type="button" onClick={() => select(t.key)}
            className={[
              'relative inline-flex items-center gap-1.5 px-3.5 py-2.5 border-none bg-transparent cursor-pointer',
              'text-sm font-semibold leading-snug font-sans',
              'transition-colors duration-[120ms]',
              '-mb-px border-b-2',
              on ? 'text-primary border-primary' : 'text-muted border-transparent hover:text-body',
            ].join(' ')}
          >
            {t.label}
            {t.count != null && (
              <span className={`text-xs font-semibold px-1.5 py-px rounded-full ${on ? 'bg-primary-soft text-primary-active' : 'bg-slate-100 text-muted'}`}>
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
