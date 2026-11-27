import { Globe2, MapPin } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { ChartTooltip } from '../components/ChartHelpers';
import { RegionalGeoMap } from '../components/RegionalGeoMap';
import { CurrencyCode, DashboardFilters, SalesRecord } from '../types/sales';
import { computeGroupedMetrics } from '../utils/analyticsEngine';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface RegionsPageProps {
  records: SalesRecord[];
  currency: CurrencyCode;
  filters: DashboardFilters;
  onUpdateFilters: (patch: Partial<DashboardFilters>) => void;
}

export function RegionsPage({
  records,
  currency,
  filters,
  onUpdateFilters,
}: RegionsPageProps) {
  const regions = computeGroupedMetrics(records, 'region');
  const states = computeGroupedMetrics(records, 'state');
  const countries = computeGroupedMetrics(records, 'country');

  return (
    <div className="space-y-6">
      {/* Interactive Geo Map + Country Summary */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          title="Interactive Regional Map"
          subtitle="Hover state or hub markers for revenue & profit details; click to filter"
          className="lg:col-span-8"
          action={
            filters.region !== 'All' ? (
              <button
                type="button"
                onClick={() => onUpdateFilters({ region: 'All', state: 'All' })}
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Show All Regions
              </button>
            ) : undefined
          }
        >
          <RegionalGeoMap
            regions={regions}
            states={states}
            currency={currency}
            selectedRegion={filters.region}
            onSelectRegion={(region) => onUpdateFilters({ region, state: 'All' })}
          />
        </ChartCard>

        <ChartCard
          title="Sales by Country"
          subtitle="National revenue & margin performance"
          className="lg:col-span-4"
          action={<Globe2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
        >
          <div className="space-y-3">
            {countries.map((c) => (
              <div
                key={c.name}
                className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {c.name}
                  </span>
                  <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                    {formatPercent(c.share)}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs tabular-nums">
                  <div>
                    <div className="text-slate-400">Revenue</div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(c.sales, currency, true)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Profit</div>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(c.profit, currency, true)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Margin</div>
                    <div className="font-semibold text-slate-700 dark:text-slate-300">
                      {formatPercent(c.margin)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Regional Revenue & Profit Analysis + Sales by State */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Regional Revenue vs Profit"
          subtitle="Side-by-side comparison across geographical territories"
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regions} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCurrency(v, currency, true)} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={54} />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="sales" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={28} />
                <Bar dataKey="profit" name="Profit" fill="#10B981" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Top States by Sales"
          subtitle="Best-performing state markets (top 10)"
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={states.slice(0, 10)}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis type="number" tickFormatter={(v) => formatCurrency(v, currency, true)} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={96} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Bar dataKey="sales" name="Revenue" fill="#6366F1" radius={[0, 4, 4, 0]} barSize={15} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Best-Performing Locations Table */}
      <ChartCard
        title="Best-Performing Locations"
        subtitle="State-level revenue, unit volume, and profit yield"
        action={<MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Rank</th>
                <th className="py-2.5 pr-4 font-semibold">State</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Orders</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Units</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Revenue</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Profit</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Margin</th>
                <th className="py-2.5 text-right font-semibold">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {states.map((s, idx) => (
                <tr
                  key={s.name}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="py-2.5 pr-4 font-mono text-slate-500">#{idx + 1}</td>
                  <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">{s.name}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {formatNumber(s.orders)}
                  </td>
                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {formatNumber(s.quantity)}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatCurrency(s.sales, currency)}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(s.profit, currency)}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {formatPercent(s.margin)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-blue-600 dark:text-blue-400">
                    {formatPercent(s.share)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
