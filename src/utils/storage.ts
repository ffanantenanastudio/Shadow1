import type { CalculationHistoryEntry, PrintRates } from '../types/print';
import { DEFAULT_PRINT_RATES, sanitizeRate } from './pricing';

const RATES_STORAGE_KEY = 'fanantenana_studio_rates_v1';
const HISTORY_STORAGE_KEY = 'fanantenana_studio_history_v1';
const MAX_HISTORY_ITEMS = 50;

export function loadSavedRates(): PrintRates {
  try {
    const raw = window.localStorage.getItem(RATES_STORAGE_KEY);
    if (!raw) return DEFAULT_PRINT_RATES;
    const parsed = JSON.parse(raw) as Partial<PrintRates>;
    return {
      bwRecto: sanitizeRate(parsed.bwRecto ?? DEFAULT_PRINT_RATES.bwRecto),
      bwRectoVerso: sanitizeRate(parsed.bwRectoVerso ?? DEFAULT_PRINT_RATES.bwRectoVerso),
      colorRecto: sanitizeRate(parsed.colorRecto ?? DEFAULT_PRINT_RATES.colorRecto),
      colorRectoVerso: sanitizeRate(
        parsed.colorRectoVerso ?? DEFAULT_PRINT_RATES.colorRectoVerso
      ),
    };
  } catch {
    return DEFAULT_PRINT_RATES;
  }
}

export function saveRates(rates: PrintRates): void {
  try {
    window.localStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(rates));
  } catch {
    // Stockage local indisponible
  }
}

export function loadSavedHistory(): CalculationHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveHistory(entries: CalculationHistoryEntry[]): void {
  try {
    const trimmed = entries.slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Stockage local indisponible
  }
}
