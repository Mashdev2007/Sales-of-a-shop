import { motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  Package,
  Percent,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { CurrencyCode } from '../types/sales';
import { KpiSummary } from '../utils/analyticsEngine';
import {
  convertCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from '../utils/formatters';
import { AnimatedCounter } from './AnimatedCounter';

interface KpiCardsRowProps {
  kpis: KpiSummary;
  currency: CurrencyCode;
  loading?: boolean;
}

export function KpiCardsRow({ kpis, currency, loading }: KpiCardsRowProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-[138px] animate-pulse rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-7 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-6 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      id: 'revenue',
      label: 'Total Revenue',
      value: kpis.totalRevenue,
      formatter: (v: number) => formatCurrency(v, currency, v >= 10000),
      subtitle: formatCurrency(kpis.totalRevenue, currency, false),
      growth: kpis.growth.revenue,
      growthSuffix: 'vs prior half',
      isMarginPts: false,
      sparkline: kpis.sparklines.revenue,
      color: '#2563EB',
      icon: DollarSign,
    },
    {
      id: 'sales',
      label: 'Total Sales (Units)',
      value: kpis.totalUnits,
      formatter: (v: number) => formatNumber(Math.round(v)),
      subtitle: `${formatNumber(kpis.totalOrders)} line items`,
      growth: kpis.growth.units,
      growthSuffix: 'vs prior half',
      isMarginPts: false,
      sparkline: kpis.sparklines.units,
      color: '#6366F1',
      icon: Package,
    },
    {
      id: 'profit',
      label: 'Total Profit',
      value: kpis.totalProfit,
      formatter: (v: number) => formatCurrency(v, currency, v >= 10000),
      subtitle: formatCurrency(kpis.totalProfit, currency, false),
      growth: kpis.growth.profit,
      growthSuffix: 'vs prior half',
      isMarginPts: false,
      sparkline: kpis.sparklines.profit,
      color: '#16A34A',
      icon: TrendingUp,
    },
    {
      id: 'margin',
      label: 'Profit Margin',
      value: kpis.profitMargin,
      formatter: (v: number) => `${v.toFixed(1)}%`,
      subtitle: `Net yield on ${formatCurrency(convertCurrency(100, currency) / convertCurrency(1, currency), currency)}`,
      growth: kpis.growth.margin,
      growthSuffix: 'pts vs prior',
      isMarginPts: true,
      sparkline: kpis.sparklines.margin,
      color: '#0EA5E9',
      icon: Percent,
    },
    {
      id: 'orders',
      label: 'Total Orders',
      value: kpis.totalOrders,
      formatter: (v: number) => formatNumber(Math.round(v)),
      subtitle: 'Completed checkouts',
      growth: kpis.growth.orders,
      growthSuffix: 'vs prior half',
      isMarginPts: false,
      sparkline: kpis.sparklines.orders,
      color: '#8B5CF6',
      icon: ShoppingCart,
    },
    {
      id: 'aov',
      label: 'Avg Order Value',
      value: kpis.averageOrderValue,
      formatter: (v: number) => formatCurrency(v, currency, false),
      subtitle: 'Revenue per order',
      growth: kpis.growth.aov,
      growthSuffix: 'vs prior half',
      isMarginPts: false,
      sparkline: kpis.sparklines.aov,
      color: '#0284C7',
      icon: Wallet,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const isPositive = card.growth >= 0;
        const sparkData =
          card.sparkline.length > 0
            ? card.sparkline.map((v, i) => ({ idx: i, v }))
            : [{ idx: 0, v: 0 }, { idx: 1, v: 0 }];

        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-blue-50 group-hover:text-blue-600 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-blue-950/60 dark:group-hover:text-blue-400">
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <div className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  <AnimatedCounter value={card.value} formatter={card.formatter} />
                </div>
                <p
                  className="mt-0.5 truncate text-[11px] text-slate-400 tabular-nums dark:text-slate-500"
                  title={card.subtitle}
                >
                  {card.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-end justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
              <div
                className={`flex items-center gap-1 text-xs font-semibold tabular-nums ${
                  isPositive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isPositive ? (
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>
                  {card.isMarginPts
                    ? `${card.growth >= 0 ? '+' : ''}${card.growth.toFixed(1)} pts`
                    : formatPercent(card.growth, true)}
                </span>
              </div>

              <div className="h-7 w-16 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparkData} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
                    <defs>
                      <linearGradient id={`spark-${card.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={card.color} stopOpacity={0.32} />
                        <stop offset="100%" stopColor={card.color} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke={card.color}
                      strokeWidth={1.75}
                      fill={`url(#spark-${card.id})`}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
