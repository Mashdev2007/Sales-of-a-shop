import { CurrencyCode } from '../types/sales';

const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; rate: number; locale: string }> = {
  USD: { symbol: '$', rate: 1, locale: 'en-US' },
  EUR: { symbol: '€', rate: 0.92, locale: 'de-DE' },
  GBP: { symbol: '£', rate: 0.79, locale: 'en-GB' },
  INR: { symbol: '₹', rate: 84.5, locale: 'en-IN' },
};

export function convertCurrency(amountUSD: number, currency: CurrencyCode): number {
  return amountUSD * CURRENCY_CONFIG[currency].rate;
}

export function formatCurrency(
  amountUSD: number,
  currency: CurrencyCode = 'USD',
  compact = false
): string {
  const cfg = CURRENCY_CONFIG[currency];
  const val = amountUSD * cfg.rate;

  if (compact) {
    if (Math.abs(val) >= 1_000_000) {
      return `${cfg.symbol}${(val / 1_000_000).toFixed(2)}M`;
    }
    if (Math.abs(val) >= 10_000) {
      return `${cfg.symbol}${(val / 1_000).toFixed(1)}K`;
    }
    if (Math.abs(val) >= 1_000) {
      return `${cfg.symbol}${(val / 1_000).toFixed(2)}K`;
    }
  }

  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: Math.abs(val) >= 100 ? 0 : 2,
  }).format(val);
}

export function formatPowerBICompact(amountUSD: number, currency: CurrencyCode = 'USD'): string {
  const cfg = CURRENCY_CONFIG[currency];
  const val = amountUSD * cfg.rate;
  if (Math.abs(val) >= 1_000_000) {
    return `${cfg.symbol}${(val / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(val) >= 1_000) {
    return `${cfg.symbol}${(val / 1_000).toFixed(val >= 100_000 ? 0 : 2)}K`;
  }
  return `${cfg.symbol}${val.toFixed(0)}`;
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatPercent(val: number, showSign = false): string {
  const sign = showSign && val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)}%`;
}

export function getMonthNameFromDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length < 2) return 'Unknown';
  const monthIdx = parseInt(parts[1], 10) - 1;
  const names = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return names[monthIdx] ?? 'Unknown';
}

export function getMonthShortFromDate(dateStr: string): string {
  return getMonthNameFromDate(dateStr).slice(0, 3);
}
