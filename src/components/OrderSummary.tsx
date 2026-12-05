import { BookmarkCheck, BookmarkPlus, Printer, RotateCcw } from 'lucide-react';
import type {
  CalculationMode,
  DuplexMode,
  PrintCalculationBreakdown,
  PrintRates,
} from '../types/print';
import { formatAriary } from '../utils/pricing';

interface OrderSummaryProps {
  mode: CalculationMode;
  clientReference: string;
  sourceLabel: string;
  duplexMode: DuplexMode;
  copies: number;
  rates: PrintRates;
  breakdown: PrintCalculationBreakdown;
  justSaved: boolean;
  onSaveToHistory: () => void;
  onPrint: () => void;
  onReset: () => void;
  onOpenRates: () => void;
}

export function OrderSummary({
  mode,
  clientReference,
  sourceLabel,
  duplexMode,
  copies,
  rates,
  breakdown,
  justSaved,
  onSaveToHistory,
  onPrint,
  onReset,
  onOpenRates,
}: OrderSummaryProps) {
  const hasFaces = breakdown.totalPrintedFaces > 0;

  return (
    <aside className="rounded-xl border border-[#E7E4DF] bg-white p-5 sm:p-6">
      <div className="border-b border-[#EFECE6] pb-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-[#1C1917]">
            Récapitulatif de commande
          </h2>
          <span className="text-xs font-medium text-[#78716C] whitespace-nowrap shrink-0">
            {mode === 'pdf' ? 'Mode PDF' : 'Mode Manuel'}
          </span>
        </div>

        {(clientReference.trim() || sourceLabel) && (
          <p className="mt-1 truncate text-xs text-[#57534E]">
            {[clientReference.trim(), sourceLabel].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>

      {/* Distinction explicite Faces imprimées vs Feuilles physiques */}
      <div className="mt-4 grid grid-cols-2 divide-x divide-[#EFECE6] border-b border-[#EFECE6] pb-4">
        <div className="pr-3">
          <p className="text-xs text-[#78716C]">Faces imprimées</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#1C1917] tabular-nums">
            {breakdown.totalPrintedFaces}
          </p>
          <p className="mt-0.5 text-xs text-[#57534E] tabular-nums">
            {breakdown.totalBwFaces} N&amp;B · {breakdown.totalColorFaces}{' '}
            Couleur
          </p>
        </div>

        <div className="pl-4">
          <p className="text-xs text-[#78716C]">Feuilles physiques</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#1C1917] tabular-nums">
            {breakdown.totalPhysicalSheets}
          </p>
          <p className="mt-0.5 text-xs text-[#57534E] tabular-nums">
            {mode === 'pdf'
              ? `${duplexMode === 'recto-verso' ? 'Recto-verso' : 'Recto'} · ${copies} ex.`
              : `${copies} ${copies > 1 ? 'exemplaires' : 'exemplaire'}`}
          </p>
        </div>
      </div>

      {/* Détail des sous-totaux */}
      <div className="mt-4 space-y-4 text-sm">
        {/* Noir & Blanc */}
        <div>
          <div className="flex items-baseline justify-between font-medium text-[#1C1917]">
            <span>Sous-total Noir &amp; blanc</span>
            <span className="font-mono font-semibold tabular-nums">
              {formatAriary(breakdown.bwSubtotal)}
            </span>
          </div>

          <div className="mt-1.5 space-y-1 text-xs text-[#57534E]">
            {breakdown.bwRectoFaces > 0 && (
              <div className="flex items-center justify-between gap-2 tabular-nums">
                <span>
                  Recto : {breakdown.bwRectoFaces}{' '}
                  {breakdown.bwRectoFaces > 1 ? 'faces' : 'face'} ×{' '}
                  {formatAriary(rates.bwRecto)}
                </span>
                <span className="font-mono">
                  {formatAriary(breakdown.bwRectoSubtotal)}
                </span>
              </div>
            )}
            {breakdown.bwRectoVersoFaces > 0 && (
              <div className="flex items-center justify-between gap-2 tabular-nums">
                <span>
                  Recto-verso : {breakdown.bwRectoVersoFaces}{' '}
                  {breakdown.bwRectoVersoFaces > 1 ? 'faces' : 'face'} ×{' '}
                  {formatAriary(rates.bwRectoVerso)}
                </span>
                <span className="font-mono">
                  {formatAriary(breakdown.bwRectoVersoSubtotal)}
                </span>
              </div>
            )}
            {breakdown.totalBwFaces === 0 && (
              <p className="text-[#A8A29E]">Aucune face noir &amp; blanc</p>
            )}
          </div>
        </div>

        {/* Couleur */}
        <div className="border-t border-[#EFECE6] pt-3">
          <div className="flex items-baseline justify-between font-medium text-[#1C1917]">
            <span>Sous-total Couleur</span>
            <span className="font-mono font-semibold text-[#9A3412] tabular-nums">
              {formatAriary(breakdown.colorSubtotal)}
            </span>
          </div>

          <div className="mt-1.5 space-y-1 text-xs text-[#57534E]">
            {breakdown.colorRectoFaces > 0 && (
              <div className="flex items-center justify-between gap-2 tabular-nums">
                <span>
                  Recto : {breakdown.colorRectoFaces}{' '}
                  {breakdown.colorRectoFaces > 1 ? 'faces' : 'face'} ×{' '}
                  {formatAriary(rates.colorRecto)}
                </span>
                <span className="font-mono">
                  {formatAriary(breakdown.colorRectoSubtotal)}
                </span>
              </div>
            )}
            {breakdown.colorRectoVersoFaces > 0 && (
              <div className="flex items-center justify-between gap-2 tabular-nums">
                <span>
                  Recto-verso : {breakdown.colorRectoVersoFaces}{' '}
                  {breakdown.colorRectoVersoFaces > 1 ? 'faces' : 'face'} ×{' '}
                  {formatAriary(rates.colorRectoVerso)}
                </span>
                <span className="font-mono">
                  {formatAriary(breakdown.colorRectoVersoSubtotal)}
                </span>
              </div>
            )}
            {breakdown.totalColorFaces === 0 && (
              <p className="text-[#A8A29E]">Aucune face couleur</p>
            )}
          </div>
        </div>

        {/* Total Général */}
        <div className="border-t-2 border-[#1C1917] pt-4">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-display text-base font-semibold text-[#1C1917]">
              Total général
            </span>
            <span className="font-mono text-3xl font-bold tracking-tight text-[#1C1917] tabular-nums">
              {formatAriary(breakdown.grandTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Boutons d'action */}
      <div className="mt-6 space-y-2.5">
        <button
          type="button"
          onClick={onSaveToHistory}
          disabled={!hasFaces}
          className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-[#B45309] ${
            justSaved
              ? 'bg-[#15803D] text-white'
              : 'bg-[#1C1917] text-white hover:bg-[#292524]'
          }`}
        >
          {justSaved ? (
            <>
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              Calcul enregistré dans l'historique
            </>
          ) : (
            <>
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              Enregistrer dans l'historique
            </>
          )}
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onPrint}
            disabled={!hasFaces}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D6D3CD] bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F5F2EC] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#B45309]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Imprimer
          </button>

          <button
            type="button"
            onClick={onReset}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D6D3CD] bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#57534E] transition-colors hover:bg-[#F5F2EC] hover:text-[#1C1917] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#B45309]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Réinitialiser
          </button>
        </div>
      </div>

      {/* Rappel discret des tarifs */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFECE6] pt-4 text-xs text-[#78716C] tabular-nums">
        <span>
          N&amp;B {rates.bwRecto}/{rates.bwRectoVerso} Ar · Couleur{' '}
          {rates.colorRecto}/{rates.colorRectoVerso} Ar
        </span>
        <button
          type="button"
          onClick={onOpenRates}
          className="font-medium text-[#78350F] underline-offset-2 hover:underline whitespace-nowrap shrink-0"
        >
          Modifier les tarifs
        </button>
      </div>
    </aside>
  );
}
