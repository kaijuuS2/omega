'use client';

import { useState, useRef } from 'react';
import { formatGs, parseGs } from '@/lib/utils/currency';

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  className?: string;
  label?: string;
  error?: string;
  min?: number;
  max?: number;
}

export function NumberInput({
  value,
  onChange,
  placeholder = 'Gs. 0',
  className = '',
  label,
  error,
  min = 0,
  max,
}: NumberInputProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayValue = focused
    ? (value === 0 ? '' : String(value))
    : (value === 0 ? '' : formatGs(value));

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const parsed = parseGs(e.target.value);
    if (max !== undefined && parsed > max) return;
    if (parsed < min) return;
    onChange(parsed);
  }

  return (
    <div>
      {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
      <input
        ref={inputRef}
        type={focused ? 'number' : 'text'}
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        className={[
          'w-full px-4 py-3 rounded-xl border text-base font-mono focus:outline-none focus:ring-2 focus:ring-accent-600 focus:border-transparent bg-gray-50',
          error ? 'border-red-300' : 'border-gray-200',
          className,
        ].join(' ')}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
