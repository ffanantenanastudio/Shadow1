import { useState } from 'react';
import { ArrowUpRight, Printer, Trash2 } from 'lucide-react';
import type { CalculationHistoryEntry } from '../types/print';
import { formatAriary } from '../utils/pricing';

interface HistoryPanelProps {
  entries: CalculationHistoryEntry[];
  onLoadManual: (entry: CalculationHistoryEntry) => void;
  onPrintEntry: (entry: CalculationHistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onGoToCalculator: () => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function HistoryPanel({
  entries,
  onLoadManual,
  onPrintEntry,
  onDeleteEntry,
  onClearAll,
  onGoToCalculator,
}: HistoryPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-xl border border-[#E7E4DF] bg-white p-5 sm:p-8">
        <div className="flex flex-col gap-3 border-b border-[#EFECE6] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1C1917]">
              Historique des calculs
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Vos devis enregistrés localement sur cet appareil ({entries.length}
              ).
            </p>
          </div>

          {entries.length > 0 && (
            <div className="flex items-center gap-2">
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D6D3CD] bg-white px-4 py-2 text-xs font-medium text-[#991B1B] transition-colors hover:bg-[#FEF2F2] whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Vider l'historique
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="min-h-[44px] rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#B91C1C] whitespace-nowrap shrink-0"
                  >
                    Confirmer la suppression
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[44px] rounded-lg border border-[#D6D3CD] bg-white px-3 py-2 text-xs font-medium text-[#57534E] hover:bg-[#F5F2EC] whitespace-nowrap shrink-0"
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {entries.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-[#1C1917]">
              Aucun calcul enregistré pour le moment
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-[#78716C]">
              Après avoir calculé une impression, cliquez sur « Enregistrer dans
              l'historique » pour retrouver le devis ici.
            </p>
            <button
              type="button"
              onClick={onGoToCalculator}
              className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#1C1917] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#292524]"
            >
              Aller au calculateur
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#EFECE6]">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className="truncate font-display text-base font-semibold text-[#1C1917]">
                      {entry.clientReference ||
                        entry.sourceLabel ||
                        'Calcul sans titre'}
                    </p>
                    <span className="text-xs text-[#78716C]">
                      {entry.mode === 'pdf' ? 'Mode PDF' : 'Mode Manuel'} ·{' '}
                      {entry.duplexLabel}
                    </span>
                  </div>

                  <p className="text-xs text-[#57534E] tabular-nums">
                    {formatDateTime(entry.createdAt)} ·{' '}
                    {entry.breakdown.totalPrintedFaces} faces (
                    {entry.breakdown.totalBwFaces} N&amp;B,{' '}
                    {entry.breakdown.totalColorFaces} Couleur) ·{' '}
                    {entry.breakdown.totalPhysicalSheets}{' '}
                    {entry.breakdown.totalPhysicalSheets > 1
                      ? 'feuilles'
                      : 'feuille'}
                  </p>

                  <p className="text-xs text-[#78716C] tabular-nums">
                    N&amp;B : {formatAriary(entry.breakdown.bwSubtotal)} ·
                    Couleur : {formatAriary(entry.breakdown.colorSubtotal)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <span className="font-mono text-lg font-bold text-[#1C1917] tabular-nums">
                    {formatAriary(entry.breakdown.grandTotal)}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadManual(entry)}
                      title="Recharger les quantités dans le calculateur manuel"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D6D3CD] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F5F2EC] whitespace-nowrap shrink-0"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      Recharger
                    </button>

                    <button
                      type="button"
                      onClick={() => onPrintEntry(entry)}
                      aria-label="Imprimer ce récapitulatif"
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#D6D3CD] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F5F2EC]"
                    >
                      <Printer className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label="Supprimer cette entrée"
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#D6D3CD] bg-white px-2.5 py-1.5 text-[#78716C] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
