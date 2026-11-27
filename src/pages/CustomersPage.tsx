import { Repeat, UserCheck, UserPlus, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { ChartCard } from '../components/ChartCard';
import { ChartTooltip } from '../components/ChartHelpers';
import { CurrencyCode, SalesRecord } from '../types/sales';
import { computeCustomerAnalytics, computeGroupedMetrics } from '../utils/analyticsEngine';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface CustomersPageProps {
  records: SalesRecord[];
  currency: CurrencyCode;
}

const SEG_COLORS = ['#2563EB', '#6366F1', '#0EA5E9', '#10B981'];

export function CustomersPage({ records, currency }: CustomersPageProps) {
  const analytics = computeCustomerAnalytics(records);
  const segments = computeGroupedMetrics(records, 'customerSegment');

  const kpiCards = [
    {
      label: 'Total Customers',
      value: analytics.totalCustomers,
      formatter: (v: number) => formatNumber(Math.round(v)),
      sub: `${formatNumber(analytics.newCustomers)} single-order buyers`,
      icon: Users,
    },
    {
      label: 'Returning Customers',
      value: analytics.returningCustomers,
      formatter: (v: number) => formatNumber(Math.round(v)),
      sub: `${analytics.avgOrdersPerCustomer.toFixed(1)} avg orders / buyer`,
      icon: UserCheck,
    },
    {
      label: 'Customer Lifetime Value',
      value: analytics.clv,
      formatter: (v: number) => formatCurrency(v, currency),
      sub: 'Average cumulative spend',
      icon: UserPlus,
    },
    {
      label: 'Customer Retention',
      value: analytics.retentionRate,
      formatter: (v: number) => `${v.toFixed(1)}%`,
      sub: 'Repeat purchase cohort rate',
      icon: Repeat,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Customer KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{c.label}</span>
                <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                <AnimatedCounter value={c.value} formatter={c.formatter} />
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.sub}</div>
            </div>
          );
        })}
      </div>

      {/* New vs Returning & Customer Segmentation */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          title="New vs Returning Customers"
          subtitle="Monthly acquisition vs repeat buyer activity"
          className="lg:col-span-7"
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.monthlyNewVsReturning}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={36} />
                <Tooltip
                  content={
                    <ChartTooltip
                      currency={currency}
                      valueFormatter={(val) => `${Math.round(val)} buyers`}
                    />
                  }
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="returningCustomers" name="Returning" stackId="cust" fill="#2563EB" barSize={20} />
                <Bar dataKey="newCustomers" name="New" stackId="cust" fill="#38BDF8" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Customer Segmentation"
          subtitle="Revenue & order distribution by customer tier"
          className="lg:col-span-5"
        >
          <div className="flex h-[280px] flex-col justify-between">
            <div className="h-[175px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="sales"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={74}
                    paddingAngle={3}
                  >
                    {segments.map((s, idx) => (
                      <Cell key={s.name} fill={SEG_COLORS[idx % SEG_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currency={currency} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
              {segments.map((s, idx) => (
                <div key={s.name} className="flex items-center justify-between rounded-md bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/60">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: SEG_COLORS[idx % SEG_COLORS.length] }}
                    />
                    <span>{s.name}</span>
                  </span>
                  <span className="font-mono text-slate-900 tabular-nums dark:text-white">
                    {formatPercent(s.share)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Purchasing Patterns & Top Customers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          title="Customer Purchasing Patterns"
          subtitle="Revenue distribution across days of the week (Weekend vs Weekday)"
          className="lg:col-span-5"
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.dayOfWeekPattern} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatCurrency(v, currency, true)} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={54} />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Bar dataKey="sales" name="Revenue" radius={[4, 4, 0, 0]} barSize={26}>
                  {analytics.dayOfWeekPattern.map((d) => (
                    <Cell key={d.day} fill={d.isWeekend ? '#6366F1' : '#3B82F6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Top Customers by Revenue"
          subtitle="Highest-value accounts ranked by cumulative spend"
          className="lg:col-span-7"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Customer</th>
                  <th className="py-2 pr-3 font-semibold">Segment</th>
                  <th className="py-2 pr-3 font-semibold">Region</th>
                  <th className="py-2 pr-3 text-right font-semibold">Orders</th>
                  <th className="py-2 pr-3 text-right font-semibold">Revenue</th>
                  <th className="py-2 text-right font-semibold">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {analytics.topCustomers.slice(0, 8).map((c) => (
                  <tr
                    key={c.customerName}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {c.customerName}
                      </div>
                      <div className="text-[11px] text-slate-400">Last: {c.lastOrderDate}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">{c.segment}</td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">{c.region}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {c.orders}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(c.sales, currency)}
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(c.profit, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
