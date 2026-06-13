import { useState, useId } from 'react';

type OptionItem = string | { value: string; label: string };

interface RadioGroupProps {
  options?: OptionItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  className?: string;
}

export function RadioGroup({ options = [], value, defaultValue, onChange, name, className = '' }: RadioGroupProps) {
  const isControlled = value !== undefined;
  const firstValue = options[0] !== undefined ? (typeof options[0] === 'string' ? options[0] : options[0].value) : '';
  const [internal, setInternal] = useState(defaultValue ?? firstValue);
  const active = isControlled ? value! : internal;
  const autoName = useId();
  const groupName = name ?? autoName;

  const select = (v: string) => {
    if (!isControlled) setInternal(v);
    onChange?.(v);
  };

  return (
    <div role="radiogroup" className={`flex flex-col gap-3 ${className}`}>
      {options.map(o => {
        const val = typeof o === 'string' ? o : o.value;
        const lbl = typeof o === 'string' ? o : o.label;
        const on = val === active;
        return (
          <label key={val} className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="radio" name={groupName} checked={on} onChange={() => select(val)}
              className="absolute opacity-0 w-0 h-0"
            />
            <span className={[
              'w-[18px] h-[18px] rounded-full shrink-0 inline-flex items-center justify-center bg-white',
              'border-2 transition-[border-color] duration-[120ms]',
              on ? 'border-primary' : 'border-[var(--border-strong)]',
            ].join(' ')}>
              {on && <span className="w-2 h-2 rounded-full bg-primary" />}
            </span>
            <span className="text-base leading-normal text-body">{lbl}</span>
          </label>
        );
      })}
    </div>
  );
}
