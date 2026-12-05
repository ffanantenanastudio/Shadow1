import type { ManualInput, PrintRates } from '../types/print';
import { formatAriary } from '../utils/pricing';
import { NumericStepper } from './NumericStepper';

interface ManualWorkspaceProps {
  input: ManualInput;
  rates: PrintRates;
  onChange: (nextInput: ManualInput) => void;
}

export function ManualWorkspace({
  input,
  rates,
  onChange,
}: ManualWorkspaceProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#E7E4DF] bg-white p-4 sm:p-6">
        <div className="border-b border-[#EFECE6] pb-3">
          <h2 className="font-display text-base font-semibold text-[#1C1917]">
            Impressions Noir &amp; Blanc
          </h2>
          <p className="mt-0.5 text-xs text-[#78716C]">
            Saisissez le nombre de faces imprimées par exemplaire.
          </p>
        </div>

        <div className="mt-4 space-y-4">
          <NumericStepper
            id="manual-bw-recto"
            label="Faces en Recto"
            helperText={`${formatAriary(rates.bwRecto)} par face · 1 face = 1 feuille`}
            value={input.bwRectoFaces}
            onChange={(val) => onChange({ ...input, bwRectoFaces: val })}
          />
          <div className="border-t border-[#F5F2EC] pt-4">
            <NumericStepper
              id="manual-bw-rv"
              label="Faces en Recto-verso"
              helperText={`${formatAriary(rates.bwRectoVerso)} par face · 2 faces = 1 feuille`}
              value={input.bwRectoVersoFaces}
              onChange={(val) => onChange({ ...input, bwRectoVersoFaces: val })}
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#E7E4DF] bg-white p-4 sm:p-6">
        <div className="border-b border-[#EFECE6] pb-3">
          <h2 className="font-display text-base font-semibold text-[#1C1917]">
            Impressions Couleur
          </h2>
          <p className="mt-0.5 text-xs text-[#78716C]">
            Saisissez le nombre de faces couleur par exemplaire.
          </p>
        </div>

        <div className="mt-4 space-y-4">
          <NumericStepper
            id="manual-color-recto"
            label="Faces en Recto"
            helperText={`${formatAriary(rates.colorRecto)} par face · 1 face = 1 feuille`}
            value={input.colorRectoFaces}
            onChange={(val) => onChange({ ...input, colorRectoFaces: val })}
          />
          <div className="border-t border-[#F5F2EC] pt-4">
            <NumericStepper
              id="manual-color-rv"
              label="Faces en Recto-verso"
              helperText={`${formatAriary(rates.colorRectoVerso)} par face · 2 faces = 1 feuille`}
              value={input.colorRectoVersoFaces}
              onChange={(val) =>
                onChange({ ...input, colorRectoVersoFaces: val })
              }
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#E7E4DF] bg-white p-4 sm:p-6">
        <NumericStepper
          id="manual-copies"
          label="Nombre d'exemplaires"
          helperText="Nombre de copies identiques du dossier"
          value={input.copies}
          min={1}
          max={999}
          onChange={(val) => onChange({ ...input, copies: val })}
        />
      </div>
    </div>
  );
}
