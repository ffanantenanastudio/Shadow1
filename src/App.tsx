import { useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, FileText, History, Printer, SlidersHorizontal } from 'lucide-react';
import { HistoryPanel } from './components/HistoryPanel';
import { ManualWorkspace } from './components/ManualWorkspace';
import { OrderSummary } from './components/OrderSummary';
import { PdfWorkspace } from './components/PdfWorkspace';
import {
  PrintableReceipt,
  type PrintableOrderData,
} from './components/PrintableReceipt';
import { RatesSettings } from './components/RatesSettings';
import type {
  AnalyzedPdfPage,
  CalculationHistoryEntry,
  CalculationMode,
  DuplexMode,
  ManualInput,
  PageColorType,
  PrintRates,
} from './types/print';
import { analyzePdfLocally, type PdfAnalysisProgress } from './utils/pdfAnalyzer';
import {
  calculateManualPrint,
  calculatePdfPrint,
  DEFAULT_PRINT_RATES,
  formatDuplexSummary,
} from './utils/pricing';
import {
  loadSavedHistory,
  loadSavedRates,
  saveHistory,
  saveRates,
} from './utils/storage';

type ActiveSection = 'calculator' | 'rates' | 'history';

const INITIAL_MANUAL_INPUT: ManualInput = {
  bwRectoFaces: 0,
  bwRectoVersoFaces: 0,
  colorRectoFaces: 0,
  colorRectoVersoFaces: 0,
  copies: 1,
};

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('calculator');
  const [mode, setMode] = useState<CalculationMode>('pdf');
  const [clientReference, setClientReference] = useState('');

  // Tarifs éditables persistés localement
  const [rates, setRates] = useState<PrintRates>(() => loadSavedRates());

  // Mode Manuel
  const [manualInput, setManualInput] = useState<ManualInput>(INITIAL_MANUAL_INPUT);

  // Mode PDF
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfFileSize, setPdfFileSize] = useState<number>(0);
  const [pdfPages, setPdfPages] = useState<AnalyzedPdfPage[]>([]);
  const [pdfDuplex, setPdfDuplex] = useState<DuplexMode>('recto');
  const [pdfCopies, setPdfCopies] = useState<number>(1);
  const [isAnalyzingPdf, setIsAnalyzingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<PdfAnalysisProgress | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Historique local
  const [history, setHistory] = useState<CalculationHistoryEntry[]>(() =>
    loadSavedHistory()
  );
  const [justSaved, setJustSaved] = useState(false);

  // Données à imprimer (commande courante ou entrée d'historique)
  const [customPrintEntry, setCustomPrintEntry] =
    useState<PrintableOrderData | null>(null);

  useEffect(() => {
    saveRates(rates);
  }, [rates]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    const handleAfterPrint = () => {
      setCustomPrintEntry(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const currentBreakdown = useMemo(() => {
    if (mode === 'pdf') {
      return calculatePdfPrint(
        {
          pages: pdfPages,
          duplexMode: pdfDuplex,
          copies: pdfCopies,
        },
        rates
      );
    }
    return calculateManualPrint(manualInput, rates);
  }, [mode, pdfPages, pdfDuplex, pdfCopies, manualInput, rates]);

  const currentCopies = mode === 'pdf' ? pdfCopies : manualInput.copies;
  const currentSourceLabel = mode === 'pdf' ? pdfFileName ?? '' : 'Saisie manuelle';
  const currentDuplexLabel = formatDuplexSummary(
    mode,
    pdfDuplex,
    currentBreakdown
  );

  const handleSelectPdfFile = async (file: File) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsAnalyzingPdf(true);
    setPdfError(null);
    setPdfProgress({ currentPage: 1, totalPages: 1 });

    try {
      const result = await analyzePdfLocally(
        file,
        (prog) => setPdfProgress(prog),
        controller.signal
      );

      setPdfFileName(result.fileName);
      setPdfFileSize(result.fileSizeBytes);
      setPdfPages(result.pages);
      setJustSaved(false);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Erreur lors de la lecture du document PDF.';
      setPdfError(message);
    } finally {
      if (abortRef.current === controller) {
        setIsAnalyzingPdf(false);
      }
    }
  };

  const handleTogglePdfPage = (pageNumber: number) => {
    setPdfPages((prev) =>
      prev.map((page) =>
        page.pageNumber === pageNumber
          ? {
              ...page,
              classification: page.classification === 'bw' ? 'color' : 'bw',
            }
          : page
      )
    );
    setJustSaved(false);
  };

  const handleSetAllPdfPages = (classification: PageColorType) => {
    setPdfPages((prev) =>
      prev.map((page) => ({ ...page, classification }))
    );
    setJustSaved(false);
  };

  const handleRestorePdfAutoDetection = () => {
    setPdfPages((prev) =>
      prev.map((page) => ({
        ...page,
        classification: page.autoDetected,
      }))
    );
    setJustSaved(false);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setIsAnalyzingPdf(false);
    setPdfProgress(null);
    setPdfError(null);
    setClientReference('');
    setJustSaved(false);

    if (mode === 'pdf') {
      setPdfFileName(null);
      setPdfFileSize(0);
      setPdfPages([]);
      setPdfDuplex('recto');
      setPdfCopies(1);
    } else {
      setManualInput(INITIAL_MANUAL_INPUT);
    }
  };

  const handleSaveToHistory = () => {
    if (currentBreakdown.totalPrintedFaces === 0) return;

    const entry: CalculationHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      clientReference: clientReference.trim(),
      mode,
      sourceLabel: currentSourceLabel,
      copies: currentCopies,
      duplexLabel: currentDuplexLabel,
      ratesSnapshot: { ...rates },
      breakdown: { ...currentBreakdown },
    };

    setHistory((prev) => [entry, ...prev]);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2200);
  };

  const handlePrintCurrent = () => {
    if (currentBreakdown.totalPrintedFaces === 0) return;
    setCustomPrintEntry(null);
    window.setTimeout(() => window.print(), 40);
  };

  const handlePrintHistoryEntry = (entry: CalculationHistoryEntry) => {
    setCustomPrintEntry({
      createdAt: entry.createdAt,
      clientReference: entry.clientReference,
      mode: entry.mode,
      sourceLabel: entry.sourceLabel,
      duplexLabel: entry.duplexLabel,
      copies: entry.copies,
      rates: entry.ratesSnapshot,
      breakdown: entry.breakdown,
    });
    window.setTimeout(() => window.print(), 40);
  };

  const handleLoadHistoryIntoManual = (entry: CalculationHistoryEntry) => {
    const copies = Math.max(1, entry.copies || 1);
    setMode('manual');
    setClientReference(entry.clientReference);
    setManualInput({
      bwRectoFaces: Math.round(entry.breakdown.bwRectoFaces / copies),
      bwRectoVersoFaces: Math.round(entry.breakdown.bwRectoVersoFaces / copies),
      colorRectoFaces: Math.round(entry.breakdown.colorRectoFaces / copies),
      colorRectoVersoFaces: Math.round(
        entry.breakdown.colorRectoVersoFaces / copies
      ),
      copies,
    });
    setActiveSection('calculator');
    setJustSaved(false);
  };

  const activePrintData: PrintableOrderData = customPrintEntry ?? {
    createdAt: new Date().toISOString(),
    clientReference,
    mode,
    sourceLabel: currentSourceLabel,
    duplexLabel: currentDuplexLabel,
    copies: currentCopies,
    rates,
    breakdown: currentBreakdown,
  };

  return (
    <div className="min-h-screen bg-[#F6F4F0] text-[#1C1917]">
      {/* Barre supérieure sobre : 3 zones strictes sur une ligne */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E7E4DF] bg-[#F6F4F0]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#calculateur"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('calculator');
            }}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            FANANTENANA STUDIO
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]"
          >
            <button
              type="button"
              onClick={() => setActiveSection('calculator')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'calculator'
                  ? 'text-[#1C1917] underline decoration-[#B45309] decoration-2 underline-offset-8'
                  : 'hover:text-[#1C1917]'
              }`}
            >
              Calculateur
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('rates')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'rates'
                  ? 'text-[#1C1917] underline decoration-[#B45309] decoration-2 underline-offset-8'
                  : 'hover:text-[#1C1917]'
              }`}
            >
              Tarifs
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('history')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                activeSection === 'history'
                  ? 'text-[#1C1917] underline decoration-[#B45309] decoration-2 underline-offset-8'
                  : 'hover:text-[#1C1917]'
              }`}
            >
              Historique ({history.length})
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrintCurrent}
              disabled={currentBreakdown.totalPrintedFaces === 0}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#292524] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Imprimer
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal écran */}
      <main className="no-print mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 md:pb-14 lg:px-8">
        {activeSection === 'calculator' && (
          <>
            <div className="mb-6 flex flex-col gap-4 border-b border-[#E7E4DF] pb-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#1C1917] sm:text-3xl">
                  Calculateur d'impression
                </h1>
                <p className="mt-1 text-sm text-[#57534E]">
                  Estimez le prix en Ariary par analyse locale d'un PDF ou par
                  saisie directe des faces.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div
                  role="tablist"
                  aria-label="Mode de calcul"
                  className="inline-flex rounded-lg border border-[#E7E4DF] bg-[#EFECE6] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'pdf'}
                    onClick={() => {
                      setMode('pdf');
                      setJustSaved(false);
                    }}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'pdf'
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    Mode PDF
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'manual'}
                    onClick={() => {
                      setMode('manual');
                      setJustSaved(false);
                    }}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'manual'
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    <Calculator className="h-4 w-4" aria-hidden="true" />
                    Mode Manuel
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className="space-y-5 lg:col-span-7">
                <div className="rounded-xl border border-[#E7E4DF] bg-white p-4 sm:p-5">
                  <label
                    htmlFor="client-reference"
                    className="block text-xs font-medium text-[#57534E]"
                  >
                    Nom du client ou référence du dossier (optionnel)
                  </label>
                  <input
                    id="client-reference"
                    type="text"
                    value={clientReference}
                    onChange={(e) => setClientReference(e.target.value)}
                    placeholder="Ex : Mémoire Licence — Rakoto"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D6D3CD] bg-[#FAFAF9] px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                {mode === 'pdf' ? (
                  <PdfWorkspace
                    fileName={pdfFileName}
                    fileSizeBytes={pdfFileSize}
                    pages={pdfPages}
                    duplexMode={pdfDuplex}
                    copies={pdfCopies}
                    rates={rates}
                    isAnalyzing={isAnalyzingPdf}
                    progress={pdfProgress}
                    errorMessage={pdfError}
                    onSelectFile={handleSelectPdfFile}
                    onDuplexChange={(d) => {
                      setPdfDuplex(d);
                      setJustSaved(false);
                    }}
                    onCopiesChange={(c) => {
                      setPdfCopies(c);
                      setJustSaved(false);
                    }}
                    onTogglePage={handleTogglePdfPage}
                    onSetAllPages={handleSetAllPdfPages}
                    onRestoreAutoDetection={handleRestorePdfAutoDetection}
                  />
                ) : (
                  <ManualWorkspace
                    input={manualInput}
                    rates={rates}
                    onChange={(next) => {
                      setManualInput(next);
                      setJustSaved(false);
                    }}
                  />
                )}
              </div>

              <div className="lg:col-span-5 lg:sticky lg:top-20">
                <OrderSummary
                  mode={mode}
                  clientReference={clientReference}
                  sourceLabel={currentSourceLabel}
                  duplexMode={pdfDuplex}
                  copies={currentCopies}
                  rates={rates}
                  breakdown={currentBreakdown}
                  justSaved={justSaved}
                  onSaveToHistory={handleSaveToHistory}
                  onPrint={handlePrintCurrent}
                  onReset={handleReset}
                  onOpenRates={() => setActiveSection('rates')}
                />
              </div>
            </div>
          </>
        )}

        {activeSection === 'rates' && (
          <RatesSettings
            rates={rates}
            onChange={setRates}
            onResetDefaults={() => setRates(DEFAULT_PRINT_RATES)}
          />
        )}

        {activeSection === 'history' && (
          <HistoryPanel
            entries={history}
            onLoadManual={handleLoadHistoryIntoManual}
            onPrintEntry={handlePrintHistoryEntry}
            onDeleteEntry={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearAll={() => setHistory([])}
            onGoToCalculator={() => setActiveSection('calculator')}
          />
        )}
      </main>

      {/* Barre de navigation mobile en zone pouce (Android) */}
      <nav
        aria-label="Navigation mobile"
        className="no-print fixed bottom-0 left-0 right-0 z-30 grid h-14 grid-cols-3 border-t border-[#E7E4DF] bg-white/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setActiveSection('calculator')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeSection === 'calculator'
              ? 'text-[#9A3412]'
              : 'text-[#57534E]'
          }`}
        >
          <Calculator className="h-5 w-5" aria-hidden="true" />
          <span>Calculateur</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('rates')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeSection === 'rates' ? 'text-[#9A3412]' : 'text-[#57534E]'
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          <span>Tarifs</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('history')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors tabular-nums ${
            activeSection === 'history' ? 'text-[#9A3412]' : 'text-[#57534E]'
          }`}
        >
          <History className="h-5 w-5" aria-hidden="true" />
          <span>Historique ({history.length})</span>
        </button>
      </nav>

      {/* Reçu A4 propre uniquement à l'impression */}
      <PrintableReceipt data={activePrintData} />
    </div>
  );
}
