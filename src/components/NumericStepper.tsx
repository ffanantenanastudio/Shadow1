import { Minus, Plus } from 'lucide-react';

interface NumericStepperProps {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (nextValue: number) => void;
  helperText?: string;
}

export function NumericStepper({
  id,
  label,
  value,
  min = 0,
  max = 99999,
  onChange,
  helperText,
}: NumericStepperProps) {
  const handleDecrement = () => {
    onChange(Math.max(min, value - 1));
  };

  const handleIncrement = () => {
    onChange(Math.min(max, value + 1));
  };

  const handleInputChange = (raw: string) => {
    if (raw === '') {
      onChange(min);
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    onChange(Math.min(max, Math.max(min, parsed)));
  };

  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[#1C1917]"
        >
          {label}
        </label>
        {helperText && (
          <p className="text-xs text-[#78716C] tabular-nums">{helperText}</p>
        )}
      </div>

      <div className="inline-flex items-center self-start rounded-lg border border-[#D6D3CD] bg-white sm:self-auto">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={value <= min}
          aria-label={`Diminuer ${label}`}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center border-r border-[#E7E4DF] text-[#44403C] transition-colors hover:bg-[#F5F2EC] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#B45309]"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>

        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={(e) => e.target.select()}
          className="min-h-[44px] w-20 bg-transparent px-2 text-center font-mono text-base font-semibold text-[#1C1917] tabular-nums focus:outline-none"
        />

        <button
          type="button"
          onClick={handleIncrement}
          disabled={value >= max}
          aria-label={`Augmenter ${label}`}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center border-l border-[#E7E4DF] text-[#44403C] transition-colors hover:bg-[#F5F2EC] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#B45309]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
