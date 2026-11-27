import { ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { ChartTooltip } from '../components/ChartHelpers';
import { CurrencyCode, SalesRecord } from '../types/sales';
import { computeGroupedMetrics, computeMonthlySeries } from '../utils/analyticsEngine';
import { formatCurrency, formatNumber } from '../utils/formatters';

interface AnalyticsPageProps {
  records: SalesRecord[];
  currency: CurrencyCode;
}

const SEG_COLORS = ['#2563EB', '#6366F1', '#0EA5E9', '#10B981'];

export function AnalyticsPage({ records, currency }: AnalyticsPageProps) {
  const [sortField, setSortField] = useState<'orderDate' | 'sales' | 'profit' | 'quantity'>('orderDate');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const monthlyData = computeMonthlySeries(records);
  const segments = computeGroupedMetrics(records, 'customerSegment');
  const channels = computeGroupedMetrics(records, 'salesChannel');

  const sortedRecords = useMemo(() => {
    const copy = [...records];
    copy.sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortAsc ? av - bv : bv - av;
      }
      return sortAsc
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [records, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / pageSize));
  const pagedRecords = sortedRecords.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else {
      setSortField(field);
      setSortAsc(false);
    }
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Profit vs Revenue */}
        <ChartCard
          title="Profit vs Revenue Analysis"
          subtitle="Monthly gross revenue compared against net profit and margin"
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="shortMonth" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCurrency(v, currency, true)} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={54} />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="sales" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={18} />
                <Bar dataKey="profit" name="Profit" fill="#10B981" radius={[4, 4, 0, 0]} barSize={18} />
                <Line type="monotone" dataKey="priorSales" name="Prior Month" stroke="#8B5CF6" strokeDasharray="4 4" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Monthly Growth % Area Chart */}
        <ChartCard
          title="Month-over-Month Growth Rate"
          subtitle="Percentage revenue delta across consecutive months"
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="mom-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="shortMonth" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={48} />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Area type="monotone" dataKey="growthPct" name="MoM Growth %" stroke="#0EA5E9" strokeWidth={2.5} fill="url(#mom-grad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Sales Performance by Channel & Customer Segmentation */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Sales Performance by Channel"
          subtitle="Revenue & profit contribution across distribution channels"
        >
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channels} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCurrency(v, currency, true)} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={54} />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="sales" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={26} />
                <Bar dataKey="profit" name="Profit" fill="#6366F1" radius={[4, 4, 0, 0]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Customer Segmentation"
          subtitle="Revenue distribution across buyer tiers"
        >
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={segments} layout="vertical" margin={{ top: 8, right: 20, left: 16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis type="number" tickFormatter={(v) => formatCurrency(v, currency, true)} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={88} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Bar dataKey="sales" name="Revenue" radius={[0, 4, 4, 0]} barSize={22}>
                  {segments.map((s, idx) => (
                    <Cell key={s.name} fill={SEG_COLORS[idx % SEG_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Granular Transaction Explorer */}
      <ChartCard
        title="Sales Ledger Explorer"
        subtitle={`${formatNumber(records.length)} filtered transactions · click column headers to sort`}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Order ID</th>
                <th className="py-2.5 pr-4 font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('orderDate')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Date</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-2.5 pr-4 font-semibold">Product</th>
                <th className="py-2.5 pr-4 font-semibold">Customer</th>
                <th className="py-2.5 pr-4 font-semibold">Region / State</th>
                <th className="py-2.5 pr-4 font-semibold">Payment</th>
                <th className="py-2.5 pr-4 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('quantity')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Qty</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-2.5 pr-4 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('sales')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Sales</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-2.5 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('profit')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Profit</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {pagedRecords.map((r) => (
                <tr
                  key={`${r.orderId}-${r.productName}`}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="py-2.5 pr-4 font-mono text-slate-600 dark:text-slate-300">
                    {r.orderId}
                  </td>
                  <td className="py-2.5 pr-4 tabular-nums text-slate-600 dark:text-slate-300">
                    {r.orderDate}
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="font-medium text-slate-900 dark:text-white">{r.productName}</div>
                    <div className="text-[11px] text-slate-400">{r.category}</div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="text-slate-800 dark:text-slate-200">{r.customerName}</div>
                    <div className="text-[11px] text-slate-400">{r.customerSegment}</div>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">
                    {r.region} · {r.state}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">{r.paymentMethod}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {r.quantity}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatCurrency(r.sales, currency)}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(r.profit, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <span className="text-slate-500 tabular-nums dark:text-slate-400">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </ChartCard>
    </div>
  );
}
