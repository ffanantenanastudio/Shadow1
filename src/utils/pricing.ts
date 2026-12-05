import type {
  DuplexMode,
  ManualInput,
  PdfInput,
  PrintCalculationBreakdown,
  PrintRates,
} from '../types/print';

export const DEFAULT_PRINT_RATES: PrintRates = {
  bwRecto: 60,
  bwRectoVerso: 45,
  colorRecto: 150,
  colorRectoVerso: 90,
};

function sanitizeCount(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.floor(value);
}

function sanitizeCopies(copies: number): number {
  if (!Number.isFinite(copies) || copies < 1) {
    return 1;
  }
  return Math.floor(copies);
}

export function sanitizeRate(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.round(value);
}

export function calculateFromFaceCounts(
  params: {
    bwRectoPerCopy: number;
    bwRectoVersoPerCopy: number;
    colorRectoPerCopy: number;
    colorRectoVersoPerCopy: number;
    copies: number;
  },
  rates: PrintRates
): PrintCalculationBreakdown {
  const copies = sanitizeCopies(params.copies);
  const bwRectoPerCopy = sanitizeCount(params.bwRectoPerCopy);
  const bwRectoVersoPerCopy = sanitizeCount(params.bwRectoVersoPerCopy);
  const colorRectoPerCopy = sanitizeCount(params.colorRectoPerCopy);
  const colorRectoVersoPerCopy = sanitizeCount(params.colorRectoVersoPerCopy);

  const bwRectoFaces = bwRectoPerCopy * copies;
  const bwRectoVersoFaces = bwRectoVersoPerCopy * copies;
  const colorRectoFaces = colorRectoPerCopy * copies;
  const colorRectoVersoFaces = colorRectoVersoPerCopy * copies;

  const totalBwFaces = bwRectoFaces + bwRectoVersoFaces;
  const totalColorFaces = colorRectoFaces + colorRectoVersoFaces;
  const totalPrintedFaces = totalBwFaces + totalColorFaces;

  const rectoSheetsPerCopy = bwRectoPerCopy + colorRectoPerCopy;
  const rectoVersoSheetsPerCopy = Math.ceil(
    (bwRectoVersoPerCopy + colorRectoVersoPerCopy) / 2
  );

  const rectoSheets = rectoSheetsPerCopy * copies;
  const rectoVersoSheets = rectoVersoSheetsPerCopy * copies;
  const totalPhysicalSheets = rectoSheets + rectoVersoSheets;

  const rBwRecto = sanitizeRate(rates.bwRecto);
  const rBwRv = sanitizeRate(rates.bwRectoVerso);
  const rColorRecto = sanitizeRate(rates.colorRecto);
  const rColorRv = sanitizeRate(rates.colorRectoVerso);

  const bwRectoSubtotal = bwRectoFaces * rBwRecto;
  const bwRectoVersoSubtotal = bwRectoVersoFaces * rBwRv;
  const bwSubtotal = bwRectoSubtotal + bwRectoVersoSubtotal;

  const colorRectoSubtotal = colorRectoFaces * rColorRecto;
  const colorRectoVersoSubtotal = colorRectoVersoFaces * rColorRv;
  const colorSubtotal = colorRectoSubtotal + colorRectoVersoSubtotal;

  const grandTotal = bwSubtotal + colorSubtotal;

  return {
    bwRectoFaces,
    bwRectoVersoFaces,
    colorRectoFaces,
    colorRectoVersoFaces,
    totalBwFaces,
    totalColorFaces,
    totalPrintedFaces,
    rectoSheets,
    rectoVersoSheets,
    totalPhysicalSheets,
    bwRectoSubtotal,
    bwRectoVersoSubtotal,
    bwSubtotal,
    colorRectoSubtotal,
    colorRectoVersoSubtotal,
    colorSubtotal,
    grandTotal,
  };
}

export function calculateManualPrint(
  input: ManualInput,
  rates: PrintRates
): PrintCalculationBreakdown {
  return calculateFromFaceCounts(
    {
      bwRectoPerCopy: input.bwRectoFaces,
      bwRectoVersoPerCopy: input.bwRectoVersoFaces,
      colorRectoPerCopy: input.colorRectoFaces,
      colorRectoVersoPerCopy: input.colorRectoVersoFaces,
      copies: input.copies,
    },
    rates
  );
}

export function calculatePdfPrint(
  input: Pick<PdfInput, 'pages' | 'duplexMode' | 'copies'>,
  rates: PrintRates
): PrintCalculationBreakdown {
  const bwPages = input.pages.filter((p) => p.classification === 'bw').length;
  const colorPages = input.pages.filter((p) => p.classification === 'color').length;

  const isDuplex = input.duplexMode === 'recto-verso';

  return calculateFromFaceCounts(
    {
      bwRectoPerCopy: isDuplex ? 0 : bwPages,
      bwRectoVersoPerCopy: isDuplex ? bwPages : 0,
      colorRectoPerCopy: isDuplex ? 0 : colorPages,
      colorRectoVersoPerCopy: isDuplex ? colorPages : 0,
      copies: input.copies,
    },
    rates
  );
}

export function formatDuplexSummary(
  mode: 'pdf' | 'manual',
  pdfDuplex: DuplexMode,
  breakdown: PrintCalculationBreakdown
): string {
  if (mode === 'pdf') {
    return pdfDuplex === 'recto' ? 'Recto' : 'Recto-verso';
  }
  const hasRecto = breakdown.bwRectoFaces > 0 || breakdown.colorRectoFaces > 0;
  const hasRv = breakdown.bwRectoVersoFaces > 0 || breakdown.colorRectoVersoFaces > 0;
  if (hasRecto && hasRv) return 'Mixte (Recto & Recto-verso)';
  if (hasRv) return 'Recto-verso';
  if (hasRecto) return 'Recto';
  return '—';
}

export function formatAriary(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const formatted = new Intl.NumberFormat('fr-FR').format(rounded);
  return `${formatted} Ar`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Ko';
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} Mo`;
}
