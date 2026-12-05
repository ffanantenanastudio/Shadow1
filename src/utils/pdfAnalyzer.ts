import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { AnalyzedPdfPage, PageColorType } from '../types/print';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export interface PdfAnalysisProgress {
  currentPage: number;
  totalPages: number;
}

export interface PdfAnalysisResult {
  fileName: string;
  fileSizeBytes: number;
  pages: AnalyzedPdfPage[];
}

function detectPageColorFromImageData(imageData: ImageData): {
  classification: PageColorType;
  colorRatio: number;
} {
  const data = imageData.data;
  const totalPixels = data.length / 4;

  let nonWhitePixels = 0;
  let chromaticPixels = 0;
  let strongChromaticPixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    if (r > 242 && g > 242 && b > 242) {
      continue;
    }

    nonWhitePixels++;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;

    if (chroma > 22) {
      chromaticPixels++;
      if (chroma > 45) {
        strongChromaticPixels++;
      }
    }
  }

  const denominator = nonWhitePixels > 0 ? nonWhitePixels : totalPixels;
  const colorRatio = denominator > 0 ? chromaticPixels / denominator : 0;

  // Une page est classée Couleur si elle contient suffisamment de pixels nettement colorés
  // (tampon, logo, titre coloré, photo) ou une proportion significative de teinte chromatique.
  const isColor = strongChromaticPixels >= 18 || colorRatio >= 0.012;

  return {
    classification: isColor ? 'color' : 'bw',
    colorRatio,
  };
}

export async function analyzePdfLocally(
  file: File,
  onProgress?: (progress: PdfAnalysisProgress) => void,
  signal?: AbortSignal
): Promise<PdfAnalysisResult> {
  const isPdfExtension = file.name.toLowerCase().endsWith('.pdf');
  const isPdfMime = file.type === 'application/pdf' || file.type === '';

  if (!isPdfExtension && !isPdfMime) {
    throw new Error('Veuillez sélectionner un document au format PDF (.pdf).');
  }

  const buffer = await file.arrayBuffer();
  if (signal?.aborted) {
    throw new DOMException('Analyse annulée', 'AbortError');
  }

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
  });

  const pdfDocument = await loadingTask.promise;
  const totalPages = pdfDocument.numPages;
  const analyzedPages: AnalyzedPdfPage[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
      if (signal?.aborted) {
        throw new DOMException('Analyse annulée', 'AbortError');
      }

      onProgress?.({ currentPage: pageNumber, totalPages });

      const page = await pdfDocument.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      const maxDimension = Math.max(baseViewport.width, baseViewport.height);
      const targetMaxPx = 460;
      const scale = maxDimension > 0 ? Math.min(1.2, targetMaxPx / maxDimension) : 0.6;
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));

      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) {
        throw new Error("Impossible d'initialiser le rendu graphique local.");
      }

      context.fillStyle = '#FFFFFF';
      context.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: context,
        canvas,
        viewport,
      }).promise;

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const { classification, colorRatio } = detectPageColorFromImageData(imageData);
      const thumbnailDataUrl = canvas.toDataURL('image/jpeg', 0.72);

      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();

      analyzedPages.push({
        pageNumber,
        autoDetected: classification,
        classification,
        colorRatio,
        thumbnailDataUrl,
      });
    }
  } finally {
    await pdfDocument.cleanup();
    await loadingTask.destroy();
  }

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    pages: analyzedPages,
  };
}
