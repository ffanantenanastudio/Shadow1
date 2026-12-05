import type {
  CalculationMode,
  PrintCalculationBreakdown,
  PrintRates,
} from '../types/print';
import { formatAriary } from '../utils/pricing';

export interface PrintableOrderData {
  createdAt: string;
  clientReference: string;
  mode: CalculationMode;
  sourceLabel: string;
  duplexLabel: string;
  copies: number;
  rates: PrintRates;
  breakdown: PrintCalculationBreakdown;
}

interface PrintableReceiptProps {
  data: PrintableOrderData;
}

export function PrintableReceipt({ data }: PrintableReceiptProps) {
  const formattedDate = new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(data.createdAt));

  return (
    <section className="hidden print:block bg-white text-black">
      <div className="border-b-2 border-black pb-4">
        <div className="flex items-baseline justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              FANANTENANA STUDIO
            </h1>
            <p className="mt-0.5 text-xs text-neutral-700">
              Récapitulatif d'impression · Calculateur d'atelier
            </p>
          </div>
          <p className="text-xs text-neutral-700">{formattedDate}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-b border-neutral-300 pb-4 text-sm">
        <div>
          <p className="text-xs text-neutral-600">Client / Référence</p>
          <p className="font-semibold">
            {data.clientReference.trim() || 'Client comptoir'}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-600">Document / Mode</p>
          <p className="font-semibold">
            {data.sourceLabel ||
              (data.mode === 'pdf' ? 'Document PDF' : 'Saisie manuelle')}{' '}
            ({data.duplexLabel})
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-4 border-b border-neutral-300 pb-4 text-sm">
        <div>
          <p className="text-xs text-neutral-600">Exemplaires</p>
          <p className="font-mono text-lg font-bold tabular-nums">
            {data.copies}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-600">Faces imprimées</p>
          <p className="font-mono text-lg font-bold tabular-nums">
            {data.breakdown.totalPrintedFaces}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-600">Feuilles physiques</p>
          <p className="font-mono text-lg font-bold tabular-nums">
            {data.breakdown.totalPhysicalSheets}
          </p>
        </div>
      </div>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-black text-left text-xs text-neutral-700">
            <th className="py-2 font-semibold">Désignation</th>
            <th className="py-2 text-right font-semibold">Faces</th>
            <th className="py-2 text-right font-semibold">Tarif unitaire</th>
            <th className="py-2 text-right font-semibold">Montant</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200 tabular-nums">
          {data.breakdown.bwRectoFaces > 0 && (
            <tr>
              <td className="py-2.5">Noir &amp; blanc — Recto</td>
              <td className="py-2.5 text-right font-mono">
                {data.breakdown.bwRectoFaces}
              </td>
              <td className="py-2.5 text-right font-mono">
                {formatAriary(data.rates.bwRecto)}
              </td>
              <td className="py-2.5 text-right font-mono font-medium">
                {formatAriary(data.breakdown.bwRectoSubtotal)}
              </td>
            </tr>
          )}
          {data.breakdown.bwRectoVersoFaces > 0 && (
            <tr>
              <td className="py-2.5">Noir &amp; blanc — Recto-verso</td>
              <td className="py-2.5 text-right font-mono">
                {data.breakdown.bwRectoVersoFaces}
              </td>
              <td className="py-2.5 text-right font-mono">
                {formatAriary(data.rates.bwRectoVerso)}
              </td>
              <td className="py-2.5 text-right font-mono font-medium">
                {formatAriary(data.breakdown.bwRectoVersoSubtotal)}
              </td>
            </tr>
          )}
          {data.breakdown.colorRectoFaces > 0 && (
            <tr>
              <td className="py-2.5">Couleur — Recto</td>
              <td className="py-2.5 text-right font-mono">
                {data.breakdown.colorRectoFaces}
              </td>
              <td className="py-2.5 text-right font-mono">
                {formatAriary(data.rates.colorRecto)}
              </td>
              <td className="py-2.5 text-right font-mono font-medium">
                {formatAriary(data.breakdown.colorRectoSubtotal)}
              </td>
            </tr>
          )}
          {data.breakdown.colorRectoVersoFaces > 0 && (
            <tr>
              <td className="py-2.5">Couleur — Recto-verso</td>
              <td className="py-2.5 text-right font-mono">
                {data.breakdown.colorRectoVersoFaces}
              </td>
              <td className="py-2.5 text-right font-mono">
                {formatAriary(data.rates.colorRectoVerso)}
              </td>
              <td className="py-2.5 text-right font-mono font-medium">
                {formatAriary(data.breakdown.colorRectoVersoSubtotal)}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-6 ml-auto max-w-xs space-y-2 border-t border-neutral-400 pt-4 text-sm tabular-nums">
        <div className="flex justify-between">
          <span>Sous-total Noir &amp; blanc</span>
          <span className="font-mono font-medium">
            {formatAriary(data.breakdown.bwSubtotal)}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Sous-total Couleur</span>
          <span className="font-mono font-medium">
            {formatAriary(data.breakdown.colorSubtotal)}
          </span>
        </div>
        <div className="flex justify-between border-t-2 border-black pt-2 text-base font-bold">
          <span>TOTAL À PAYER</span>
          <span className="font-mono text-xl">
            {formatAriary(data.breakdown.grandTotal)}
          </span>
        </div>
      </div>

      <p className="mt-10 border-t border-neutral-300 pt-3 text-center text-xs text-neutral-600">
        FANANTENANA STUDIO · Merci pour votre confiance
      </p>
    </section>
  );
}
