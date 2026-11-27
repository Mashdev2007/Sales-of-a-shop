import { CurrencyCode } from '../types/sales';
import { formatCurrency, formatNumber } from '../utils/formatters';

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: Record<string, unknown>;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  currency: CurrencyCode;
  valueFormatter?: (val: number, name?: string) => string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  currency,
  valueFormatter,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
      {label && (
        <div className="mb-1.5 font-display font-semibold text-slate-900 dark:text-slate-100">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const val = typeof entry.value === 'number' ? entry.value : 0;
          const formatted = valueFormatter
            ? valueFormatter(val, entry.name)
            : entry.dataKey === 'quantity' || entry.dataKey === 'orders'
              ? formatNumber(val)
              : entry.dataKey === 'growthPct' || entry.dataKey === 'margin'
                ? `${val.toFixed(1)}%`
                : formatCurrency(val, currency);

          return (
            <div key={idx} className="flex items-center justify-between gap-4 tabular-nums">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color || '#2563EB' }}
                />
                <span>{entry.name || entry.dataKey}</span>
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ProfitGaugeProps {
  profit: number;
  revenue: number;
  currency: CurrencyCode;
}

export function ProfitGauge({ profit, revenue, currency }: ProfitGaugeProps) {
  const ratio = revenue > 0 ? Math.min(Math.max(profit / revenue, 0), 1) : 0;
  const radius = 84;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="flex h-full flex-col items-center justify-center py-2">
      <div className="relative flex w-full max-w-[260px] flex-col items-center">
        <svg viewBox="0 0 220 130" className="w-full overflow-visible">
          <defs>
            <linearGradient id="gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>
          {/* Background Semi-Circle */}
          <path
            d="M 26 112 A 84 84 0 0 1 194 112"
            fill="none"
            stroke="currentColor"
            strokeWidth="22"
            strokeLinecap="butt"
            className="text-slate-200 dark:text-slate-800"
          />
          {/* Value Arc */}
          <path
            d="M 26 112 A 84 84 0 0 1 194 112"
            fill="none"
            stroke="url(#gauge-grad)"
            strokeWidth="22"
            strokeLinecap="butt"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
          <text
            x="26"
            y="128"
            textAnchor="middle"
            className="fill-slate-400 text-[10px] tabular-nums dark:fill-slate-500"
          >
            {formatCurrency(0, currency, true)}
          </text>
          <text
            x="194"
            y="128"
            textAnchor="middle"
            className="fill-slate-400 text-[10px] tabular-nums dark:fill-slate-500"
          >
            {formatCurrency(revenue, currency, true)}
          </text>
        </svg>

        <div className="-mt-11 text-center">
          <div className="font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {formatCurrency(profit, currency, true)}
          </div>
          <div className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {(ratio * 100).toFixed(1)}% of total revenue
          </div>
        </div>
      </div>
    </div>
  );
}
