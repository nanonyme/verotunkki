import {
  calculateFIFOCapitalGains,
  CapitalResults,
  calculateFIFOTransactions,
} from './fifo';
import { Operation, Transaction } from './types';

/**
 * For each unique non-empty ISIN, finds the chronologically latest `tuote` name
 * and applies it to every entry sharing that ISIN.
 * Entries with an empty or absent ISIN are left unchanged.
 */
export function normalizeNamesByIsin<T extends { tuote: string; paivays: Date; isin?: string }>(
  transactions: T[]
): T[] {
  const isinToLatest = new Map<string, { tuote: string; date: Date }>();

  for (const t of transactions) {
    if (!t.isin) continue;
    const d = new Date(t.paivays);
    const existing = isinToLatest.get(t.isin);
    if (!existing || d > existing.date) {
      isinToLatest.set(t.isin, { tuote: t.tuote, date: d });
    }
  }

  return transactions.map(t => {
    if (!t.isin) return t;
    const canonical = isinToLatest.get(t.isin);
    if (!canonical || canonical.tuote === t.tuote) return t;
    return { ...t, tuote: canonical.tuote };
  });
}

/**
 * Returns only the transactions whose sell date falls in the given calendar year.
 * Pass `null` for year to return all transactions unchanged.
 */
export function filterTransactionsByYear<T extends Pick<Transaction, 'selldate'>>(
  transactions: T[],
  year: number | null
): T[] {
  if (year === null) return transactions;
  return transactions.filter(t => new Date(t.selldate).getFullYear() === year);
}

/**
 * Returns the sorted list of distinct sell-date years present in the transactions.
 */
export function getSellYears<T extends Pick<Transaction, 'selldate'>>(
  transactions: T[]
): number[] {
  const years = new Set(transactions.map(t => new Date(t.selldate).getFullYear()));
  return Array.from(years).sort((a, b) => a - b);
}

export { calculateFIFOCapitalGains, calculateFIFOTransactions, normalizeNamesByIsin };
export type { CapitalResults, Operation };

