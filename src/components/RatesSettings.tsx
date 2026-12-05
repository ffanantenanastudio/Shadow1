import { RotateCcw } from 'lucide-react';
import type { PrintRates } from '../types/print';
import { DEFAULT_PRINT_RATES, sanitizeRate } from '../utils/pricing';

interface RatesSettingsProps {
  rates: PrintRates;
  onChange: (nextRates: PrintRates) => void;
  onResetDefaults: () => void;
}

interface RateFieldProps {
  id: string;
  label: string;
  description: string;
  value: number;
  defaultValue: number;
  onChange: (val: number) => void;
}

function RateField({
  id,
  label,
  description,
  value,
  defaultValue,
  onChange,
}: RateFieldProps) {
  return (
    <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <label htmlFor={id} className="block text-sm font-medium text-[#1C1917]">
          {label}
        </label>
        <p className="text-xs text-[#78716C] tabular-nums">
          {description} · Défaut : {defaultValue} Ar
        </p>
      </div>

      <div className="inline-flex items-center self-start rounded-lg border border-[#D6D3CD] bg-white sm:self-auto">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={100000}
          value={value}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === '') {
              onChange(0);
              return;
            }
            const parsed = Number.parseInt(raw, 10);
            if (!Number.isNaN(parsed)) {
              onChange(sanitizeRate(parsed));
            }
          }}
          onFocus={(e) => e.target.select()}
          className="min-h-[44px] w-28 bg-transparent px-3 text-right font-mono text-base font-semibold text-[#1C1917] tabular-nums focus:outline-none"
        />
        <span className="border-l border-[#E7E4DF] bg-[#FAFAF9] px-3 py-2.5 text-xs font-medium text-[#57534E]">
          Ar / face
        </span>
      </div>
    </div>
  );
}

export function RatesSettings({
  rates,
  onChange,
  onResetDefaults,
}: RatesSettingsProps) {
  const isDefault =
    rates.bwRecto === DEFAULT_PRINT_RATES.bwRecto &&
    rates.bwRectoVerso === DEFAULT_PRINT_RATES.bwRectoVerso &&
    rates.colorRecto === DEFAULT_PRINT_RATES.colorRecto &&
    rates.colorRectoVerso === DEFAULT_PRINT_RATES.colorRectoVerso;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-xl border border-[#E7E4DF] bg-white p-5 sm:p-8">
        <div className="flex flex-col gap-3 border-b border-[#EFECE6] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1C1917]">
              Paramètres des tarifs
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Modifiez les prix unitaires par face imprimée. Les modifications
              sont enregistrées automatiquement sur cet appareil.
            </p>
          </div>

          <button
            type="button"
            onClick={onResetDefaults}
            disabled={isDefault}
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-lg border border-[#D6D3CD] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F5F2EC] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Rétablir les tarifs par défaut
          </button>
        </div>

        <div className="divide-y divide-[#EFECE6]">
          <RateField
            id="rate-bw-recto"
            label="Noir & blanc — Recto"
            description="Facturé pour chaque face N&B imprimée sur une seule face de la feuille"
            value={rates.bwRecto}
            defaultValue={DEFAULT_PRINT_RATES.bwRecto}
            onChange={(val) => onChange({ ...rates, bwRecto: val })}
          />
          <RateField
            id="rate-bw-rv"
            label="Noir & blanc — Recto-verso"
            description="Facturé pour chaque face N&B imprimée en double face"
            value={rates.bwRectoVerso}
            defaultValue={DEFAULT_PRINT_RATES.bwRectoVerso}
            onChange={(val) => onChange({ ...rates, bwRectoVerso: val })}
          />
          <RateField
            id="rate-color-recto"
            label="Couleur — Recto"
            description="Facturé pour chaque face couleur imprimée sur une seule face"
            value={rates.colorRecto}
            defaultValue={DEFAULT_PRINT_RATES.colorRecto}
            onChange={(val) => onChange({ ...rates, colorRecto: val })}
          />
          <RateField
            id="rate-color-rv"
            label="Couleur — Recto-verso"
            description="Facturé pour chaque face couleur imprimée en double face"
            value={rates.colorRectoVerso}
            defaultValue={DEFAULT_PRINT_RATES.colorRectoVerso}
            onChange={(val) => onChange({ ...rates, colorRectoVerso: val })}
          />
        </div>
      </div>
    </div>
  );
}
