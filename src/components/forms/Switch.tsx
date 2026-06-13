import { useState } from 'react';

interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  size?: 'sm' | 'md';
}

export function Switch({ checked, defaultChecked = false, onChange, disabled = false, label, size = 'md' }: SwitchProps) {
  const isControlled = checked !== undefined;
  const [internal, setInternal] = useState(defaultChecked);
  const on = isControlled ? checked! : internal;

  const isMd = size === 'md';
  const w = isMd ? 42 : 34;
  const h = isMd ? 24 : 20;
  const k = isMd ? 18 : 14;
  const offset = (h - k) / 2;
  const knobLeft = on ? w - k - offset : offset;

  const toggle = () => {
    if (disabled) return;
    if (!isControlled) setInternal(v => !v);
    onChange?.(!on);
  };

  const knob = (
    <button
      type="button" role="switch" aria-checked={on} disabled={disabled} onClick={toggle}
      className={[
        'relative rounded-full border-0 p-0 cursor-pointer',
        'transition-colors duration-[180ms]',
        on ? 'bg-primary' : 'bg-slate-300',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
      ].filter(Boolean).join(' ')}
      style={{ width: w, height: h }}
    >
      <span
        className="absolute rounded-full bg-white shadow-sm transition-[left] duration-[180ms]"
        style={{ top: offset, left: knobLeft, width: k, height: k }}
      />
    </button>
  );

  if (!label) return knob;
  return (
    <label className={`inline-flex items-center gap-2.5 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      {knob}
      <span className="text-base leading-normal text-body">{label}</span>
    </label>
  );
}
