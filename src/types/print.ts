export type CalculationMode = 'pdf' | 'manual';

export type DuplexMode = 'recto' | 'recto-verso';

export type PageColorType = 'bw' | 'color';

export interface PrintRates {
  bwRecto: number;
  bwRectoVerso: number;
  colorRecto: number;
  colorRectoVerso: number;
}

export interface AnalyzedPdfPage {
  pageNumber: number;
  autoDetected: PageColorType;
  classification: PageColorType;
  colorRatio: number;
  thumbnailDataUrl: string;
}

export interface ManualInput {
  bwRectoFaces: number;
  bwRectoVersoFaces: number;
  colorRectoFaces: number;
  colorRectoVersoFaces: number;
  copies: number;
}

export interface PdfInput {
  fileName: string;
  fileSizeBytes: number;
  pages: AnalyzedPdfPage[];
  duplexMode: DuplexMode;
  copies: number;
}

export interface PrintCalculationBreakdown {
  bwRectoFaces: number;
  bwRectoVersoFaces: number;
  colorRectoFaces: number;
  colorRectoVersoFaces: number;
  totalBwFaces: number;
  totalColorFaces: number;
  totalPrintedFaces: number;
  rectoSheets: number;
  rectoVersoSheets: number;
  totalPhysicalSheets: number;
  bwRectoSubtotal: number;
  bwRectoVersoSubtotal: number;
  bwSubtotal: number;
  colorRectoSubtotal: number;
  colorRectoVersoSubtotal: number;
  colorSubtotal: number;
  grandTotal: number;
}

export interface CalculationHistoryEntry {
  id: string;
  createdAt: string;
  clientReference: string;
  mode: CalculationMode;
  sourceLabel: string;
  copies: number;
  duplexLabel: string;
  ratesSnapshot: PrintRates;
  breakdown: PrintCalculationBreakdown;
}
