import { useRef, useState } from 'react';
import {
  FileText,
  FolderOpen,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type {
  AnalyzedPdfPage,
  DuplexMode,
  PageColorType,
  PrintRates,
} from '../types/print';
import type { PdfAnalysisProgress } from '../utils/pdfAnalyzer';
import { formatAriary, formatFileSize } from '../utils/pricing';
import { NumericStepper } from './NumericStepper';

type PageFilter = 'all' | 'bw' | 'color';

interface PdfWorkspaceProps {
  fileName: string | null;
  fileSizeBytes: number;
  pages: AnalyzedPdfPage[];
  duplexMode: DuplexMode;
  copies: number;
  rates: PrintRates;
  isAnalyzing: boolean;
  progress: PdfAnalysisProgress | null;
  errorMessage: string | null;
  onSelectFile: (file: File) => void;
  onDuplexChange: (mode: DuplexMode) => void;
  onCopiesChange: (copies: number) => void;
  onTogglePage: (pageNumber: number) => void;
  onSetAllPages: (classification: PageColorType) => void;
  onRestoreAutoDetection: () => void;
}

export function PdfWorkspace({
  fileName,
  fileSizeBytes,
  pages,
  duplexMode,
  copies,
  rates,
  isAnalyzing,
  progress,
  errorMessage,
  onSelectFile,
  onDuplexChange,
  onCopiesChange,
  onTogglePage,
  onSetAllPages,
  onRestoreAutoDetection,
}: PdfWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [filter, setFilter] = useState<PageFilter>('all');

  const bwCount = pages.filter((p) => p.classification === 'bw').length;
  const colorCount = pages.filter((p) => p.classification === 'color').length;
  const hasManualEdits = pages.some(
    (p) => p.classification !== p.autoDetected
  );

  const filteredPages = pages.filter((page) => {
    if (filter === 'all') return true;
    return page.classification === filter;
  });

  const handleFileList = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onSelectFile(files[0]);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        onChange={(e) => {
          handleFileList(e.target.files);
          e.target.value = '';
        }}
      />

      {!fileName && !isAnalyzing && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileList(e.dataTransfer.files);
          }}
          className={`rounded-xl border-2 border-dashed p-6 sm:p-10 text-center transition-colors ${
            isDragging
              ? 'border-[#B45309] bg-[#FEF3C7]/40'
              : 'border-[#D6D3CD] bg-white hover:border-[#A8A29E]'
          }`}
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F2EC] text-[#78350F]">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-[#1C1917]">
            Déposez votre document PDF ici
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#57534E]">
            Le nombre de pages et la présence de couleur sur chaque page sont
            détectés automatiquement.
          </p>

          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292524] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B45309]"
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              Choisir un fichier PDF
            </button>
          </div>

          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#78716C]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#78350F]" aria-hidden="true" />
            <span>
              Analyse 100 % locale dans votre navigateur — aucun document envoyé
              en ligne
            </span>
          </p>
        </div>
      )}

      {isAnalyzing && (
        <div className="rounded-xl border border-[#E7E4DF] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <Loader2
              className="h-5 w-5 animate-spin text-[#B45309]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#1C1917]">
                Analyse locale des pages en cours…
              </p>
              <p className="text-xs text-[#57534E] tabular-nums">
                {progress
                  ? `Page ${progress.currentPage} sur ${progress.totalPages}`
                  : 'Chargement du fichier PDF'}
              </p>
            </div>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
            <div
              className="h-full bg-[#B45309] transition-all duration-150"
              style={{
                width:
                  progress && progress.totalPages > 0
                    ? `${Math.round(
                        (progress.currentPage / progress.totalPages) * 100
                      )}%`
                    : '15%',
              }}
            />
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
        >
          <p className="font-medium">Impossible d'analyser ce fichier</p>
          <p className="mt-1 text-xs text-[#7F1D1D]">{errorMessage}</p>
        </div>
      )}

      {fileName && !isAnalyzing && pages.length > 0 && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#E7E4DF] bg-white p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F5F2EC] text-[#78350F]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1C1917]">
                    {fileName}
                  </p>
                  <p className="mt-0.5 text-xs text-[#57534E] tabular-nums">
                    {pages.length} {pages.length > 1 ? 'pages' : 'page'} ·{' '}
                    {bwCount} Noir &amp; blanc · {colorCount}{' '}
                    {colorCount > 1 ? 'Couleurs' : 'Couleur'} ·{' '}
                    {formatFileSize(fileSizeBytes)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D6D3CD] bg-white px-4 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F5F2EC] whitespace-nowrap shrink-0"
              >
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                Changer de PDF
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EFECE6] pt-5 sm:grid-cols-2 sm:items-center">
              <div>
                <span className="block text-sm font-medium text-[#1C1917]">
                  Mode d'impression
                </span>
                <p className="mt-0.5 text-xs text-[#78716C] tabular-nums">
                  {duplexMode === 'recto'
                    ? `N&B ${formatAriary(rates.bwRecto)} · Couleur ${formatAriary(rates.colorRecto)} / face`
                    : `N&B ${formatAriary(rates.bwRectoVerso)} · Couleur ${formatAriary(rates.colorRectoVerso)} / face`}
                </p>
                <div
                  role="group"
                  aria-label="Mode d'impression"
                  className="mt-2 inline-flex rounded-lg bg-[#F5F2EC] p-1"
                >
                  <button
                    type="button"
                    onClick={() => onDuplexChange('recto')}
                    className={`min-h-[40px] rounded-md px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      duplexMode === 'recto'
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Recto
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplexChange('recto-verso')}
                    className={`min-h-[40px] rounded-md px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      duplexMode === 'recto-verso'
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Recto-verso
                  </button>
                </div>
              </div>

              <NumericStepper
                id="pdf-copies"
                label="Nombre d'exemplaires"
                helperText="Multiplie les faces et feuilles"
                value={copies}
                min={1}
                max={999}
                onChange={onCopiesChange}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E7E4DF] bg-white p-4 sm:p-6">
            <div className="flex flex-col gap-3 border-b border-[#EFECE6] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-[#1C1917]">
                  Vérification page par page
                </h3>
                <p className="text-xs text-[#57534E]">
                  Appuyez sur une page pour basculer entre Noir &amp; blanc et
                  Couleur.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSetAllPages('bw')}
                  className="min-h-[38px] rounded-lg border border-[#E7E4DF] px-3 py-1.5 text-xs font-medium text-[#44403C] transition-colors hover:bg-[#F5F2EC] whitespace-nowrap shrink-0"
                >
                  Tout N&amp;B
                </button>
                <button
                  type="button"
                  onClick={() => onSetAllPages('color')}
                  className="min-h-[38px] rounded-lg border border-[#E7E4DF] px-3 py-1.5 text-xs font-medium text-[#44403C] transition-colors hover:bg-[#F5F2EC] whitespace-nowrap shrink-0"
                >
                  Tout Couleur
                </button>
                {hasManualEdits && (
                  <button
                    type="button"
                    onClick={onRestoreAutoDetection}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E4DF] px-3 py-1.5 text-xs font-medium text-[#78350F] transition-colors hover:bg-[#FEF3C7]/40 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Détection auto
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1 rounded-lg bg-[#F5F2EC] p-1 w-fit">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  filter === 'all'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Toutes ({pages.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('bw')}
                className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  filter === 'bw'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Noir &amp; blanc ({bwCount})
              </button>
              <button
                type="button"
                onClick={() => setFilter('color')}
                className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  filter === 'color'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Couleur ({colorCount})
              </button>
            </div>

            {filteredPages.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#78716C]">
                Aucune page dans cette catégorie.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {filteredPages.map((page) => {
                  const isColor = page.classification === 'color';
                  const isOverridden =
                    page.classification !== page.autoDetected;

                  return (
                    <button
                      key={page.pageNumber}
                      type="button"
                      onClick={() => onTogglePage(page.pageNumber)}
                      aria-label={`Page ${page.pageNumber}, classée ${
                        isColor ? 'Couleur' : 'Noir et blanc'
                      }. Appuyez pour changer.`}
                      className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-all focus-visible:outline-2 focus-visible:outline-[#B45309] ${
                        isColor
                          ? 'border-[#B45309]/60 bg-[#FFFBEB]/50 hover:border-[#B45309]'
                          : 'border-[#E7E4DF] bg-[#FAFAF9] hover:border-[#A8A29E]'
                      }`}
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[#EFECE6] bg-white">
                        {page.thumbnailDataUrl ? (
                          <img
                            src={page.thumbnailDataUrl}
                            alt={`Aperçu page ${page.pageNumber}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-[#A8A29E]">
                            Page {page.pageNumber}
                          </div>
                        )}
                      </div>

                      <div className="flex w-full flex-col gap-0.5 p-2.5">
                        <div className="flex items-center justify-between gap-1 text-xs">
                          <span className="font-mono font-medium text-[#57534E] tabular-nums">
                            P.{page.pageNumber}
                          </span>
                          {isOverridden && (
                            <span className="text-[11px] text-[#78716C]">
                              Corrigé
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            isColor ? 'text-[#9A3412]' : 'text-[#1C1917]'
                          }`}
                        >
                          {isColor ? 'Couleur' : 'Noir & blanc'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
