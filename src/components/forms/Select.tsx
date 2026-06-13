import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

type OptionItem = string | { value: string; label: string };

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  hint?: string;
  options?: OptionItem[];
  size?: 'sm' | 'md' | 'lg';
  wrapClassName?: string;
}

export function Select({ label, hint, options = [], size = 'md', id, wrapClassName, disabled, className, ...rest }: SelectProps) {
  const autoId = useId();
  const selId = id || autoId;
  const h = size === 'sm' ? 'h-9' : size === 'lg' ? 'h-12' : 'h-10';

  return (
    <div className={`flex flex-col gap-1.5 ${wrapClassName ?? ''}`}>
      {label && <label htmlFor={selId} className="text-sm font-semibold leading-snug text-strong">{label}</label>}
      <div className="relative">
        <select
          id={selId}
          disabled={disabled}
          className={[
            'appearance-none w-full pr-9 pl-3 rounded-md border border-border',
            'text-base text-strong font-sans',
            'focus:outline-none focus:border-primary focus:shadow-focus',
            'transition-[border-color,box-shadow] duration-[120ms]',
            h,
            disabled ? 'bg-sunken cursor-not-allowed' : 'bg-white cursor-pointer',
            className ?? '',
          ].join(' ')}
          {...rest}
        >
          {options.map(o => {
            const val = typeof o === 'string' ? o : o.value;
            const lbl = typeof o === 'string' ? o : o.label;
            return <option key={val} value={val}>{lbl}</option>;
          })}
        </select>
        <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-subtle inline-flex">
          <ChevronDown size={14} strokeWidth={2.2} />
        </span>
      </div>
      {hint && <span className="text-xs leading-snug text-muted">{hint}</span>}
    </div>
  );
}
