import assert from 'node:assert/strict';
import test from 'node:test';
import type { AnalyzedPdfPage } from '../types/print';
import {
  calculateManualPrint,
  calculatePdfPrint,
  DEFAULT_PRINT_RATES,
  formatAriary,
} from './pricing';

function makePages(bwCount: number, colorCount: number): AnalyzedPdfPage[] {
  const pages: AnalyzedPdfPage[] = [];
  for (let i = 0; i < bwCount; i++) {
    pages.push({
      pageNumber: pages.length + 1,
      autoDetected: 'bw',
      classification: 'bw',
      colorRatio: 0,
      thumbnailDataUrl: '',
    });
  }
  for (let i = 0; i < colorCount; i++) {
    pages.push({
      pageNumber: pages.length + 1,
      autoDetected: 'color',
      classification: 'color',
      colorRatio: 0.25,
      thumbnailDataUrl: '',
    });
  }
  return pages;
}

test('calcul manuel recto simple avec tarifs par défaut', () => {
  const result = calculateManualPrint(
    {
      bwRectoFaces: 10,
      bwRectoVersoFaces: 0,
      colorRectoFaces: 4,
      colorRectoVersoFaces: 0,
      copies: 1,
    },
    DEFAULT_PRINT_RATES
  );

  assert.equal(result.totalBwFaces, 10);
  assert.equal(result.totalColorFaces, 4);
  assert.equal(result.totalPrintedFaces, 14);
  assert.equal(result.totalPhysicalSheets, 14);
  assert.equal(result.bwSubtotal, 600);
  assert.equal(result.colorSubtotal, 600);
  assert.equal(result.grandTotal, 1200);
});

test('calcul manuel recto-verso avec nombre de faces impair et feuilles physiques', () => {
  const result = calculateManualPrint(
    {
      bwRectoFaces: 0,
      bwRectoVersoFaces: 5,
      colorRectoFaces: 0,
      colorRectoVersoFaces: 0,
      copies: 1,
    },
    DEFAULT_PRINT_RATES
  );

  assert.equal(result.totalPrintedFaces, 5);
  assert.equal(result.totalPhysicalSheets, 3);
  assert.equal(result.bwSubtotal, 225);
  assert.equal(result.grandTotal, 225);
});

test('calcul manuel mixte recto et recto-verso sur 2 exemplaires', () => {
  const result = calculateManualPrint(
    {
      bwRectoFaces: 2,
      bwRectoVersoFaces: 3,
      colorRectoFaces: 1,
      colorRectoVersoFaces: 1,
      copies: 2,
    },
    DEFAULT_PRINT_RATES
  );

  // Par exemplaire : 3 recto -> 3 feuilles ; 4 recto-verso -> 2 feuilles => 5 feuilles/ex => 10 feuilles
  // Faces totales : (2+3)*2 = 10 N&B, (1+1)*2 = 4 Couleur => 14 faces
  // Prix : N&B = 4*60 + 6*45 = 240 + 270 = 510 Ar ; Couleur = 2*150 + 2*90 = 300 + 180 = 480 Ar
  assert.equal(result.totalBwFaces, 10);
  assert.equal(result.totalColorFaces, 4);
  assert.equal(result.totalPrintedFaces, 14);
  assert.equal(result.totalPhysicalSheets, 10);
  assert.equal(result.bwSubtotal, 510);
  assert.equal(result.colorSubtotal, 480);
  assert.equal(result.grandTotal, 990);
});

test('calcul PDF en mode recto et recto-verso avec plusieurs exemplaires', () => {
  const pages = makePages(7, 2); // 9 pages au total

  const recto = calculatePdfPrint(
    { pages, duplexMode: 'recto', copies: 2 },
    DEFAULT_PRINT_RATES
  );
  assert.equal(recto.totalBwFaces, 14);
  assert.equal(recto.totalColorFaces, 4);
  assert.equal(recto.totalPrintedFaces, 18);
  assert.equal(recto.totalPhysicalSheets, 18);
  assert.equal(recto.bwSubtotal, 840);
  assert.equal(recto.colorSubtotal, 600);
  assert.equal(recto.grandTotal, 1440);

  const rectoVerso = calculatePdfPrint(
    { pages, duplexMode: 'recto-verso', copies: 2 },
    DEFAULT_PRINT_RATES
  );
  // 9 pages en recto-verso = 5 feuilles par exemplaire -> 10 feuilles pour 2 exemplaires
  assert.equal(rectoVerso.totalPrintedFaces, 18);
  assert.equal(rectoVerso.totalPhysicalSheets, 10);
  assert.equal(rectoVerso.bwSubtotal, 14 * 45);
  assert.equal(rectoVerso.colorSubtotal, 4 * 90);
  assert.equal(rectoVerso.grandTotal, 630 + 360);
});

test('tarifs personnalisés et valeurs négatives sécurisées', () => {
  const customRates = {
    bwRecto: 80,
    bwRectoVerso: 50,
    colorRecto: 200,
    colorRectoVerso: 120,
  };

  const result = calculateManualPrint(
    {
      bwRectoFaces: -5,
      bwRectoVersoFaces: 4,
      colorRectoFaces: 2,
      colorRectoVersoFaces: 0,
      copies: 0,
    },
    customRates
  );

  assert.equal(result.bwRectoFaces, 0);
  assert.equal(result.bwRectoVersoFaces, 4);
  assert.equal(result.colorRectoFaces, 2);
  assert.equal(result.bwSubtotal, 200);
  assert.equal(result.colorSubtotal, 400);
  assert.equal(result.grandTotal, 600);
});

test('formatage Ariary', () => {
  assert.match(formatAriary(1500), /^1[\s\u202f\u00a0]500 Ar$/);
  assert.equal(formatAriary(0), '0 Ar');
});
