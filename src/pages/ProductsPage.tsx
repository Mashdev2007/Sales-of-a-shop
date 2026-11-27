import { ArrowDownRight, ArrowUpRight, Award, PackageCheck, TrendingDown } from 'lucide-react';
import { motion } from 'motion/react';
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
import { ChartCard } from '../components/ChartCard';
import { ChartTooltip } from '../components/ChartHelpers';
import { CurrencyCode, SalesRecord } from '../types/sales';
import { computeGroupedMetrics, computeProductMetrics } from '../utils/analyticsEngine';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface ProductsPageProps {
  records: SalesRecord[];
  currency: CurrencyCode;
}

const CAT_COLORS = ['#2563EB', '#6366F1', '#0EA5E9', '#10B981', '#F59E0B'];

export function ProductsPage({ records, currency }: ProductsPageProps) {
  const products = computeProductMetrics(records);
  const categories = computeGroupedMetrics(records, 'category');

  const topSelling = products.slice(0, 3);
  const leastSelling = [...products].reverse().slice(0, 3);
  const maxSales = Math.max(1, ...products.map((p) => p.sales));

  return (
    <div className="space-y-6">
      {/* Top Selling & Best Category Summary Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Top-Selling Product Leaders */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Top-Selling Products
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Highest revenue generating SKUs in active scope
              </p>
            </div>
            <Award className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {topSelling.map((prod, idx) => (
              <motion.div
                key={prod.productName}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
                className="flex flex-col justify-between rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Rank #{idx + 1} · {prod.category}</span>
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {prod.margin.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {prod.productName}
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-slate-200/70 pt-3 text-xs tabular-nums dark:border-slate-700/60">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Revenue</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(prod.sales, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Profit</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(prod.profit, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Units Sold</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {formatNumber(prod.quantity)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Least-Selling Watchlist */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Least-Selling Products
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lowest revenue contribution SKUs
              </p>
            </div>
            <TrendingDown className="h-4 w-4 text-rose-500" />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {leastSelling.map((prod) => (
              <div key={prod.productName} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="truncate font-medium text-sm text-slate-900 dark:text-white">
                    {prod.productName}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {prod.category} · {formatNumber(prod.quantity)} units
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(prod.sales, currency)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Profit {formatCurrency(prod.profit, currency)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product-wise Revenue vs Profit & Category Performance */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          title="Product-wise Revenue & Profit"
          subtitle="Side-by-side comparison of gross sales and net profit per product"
          className="lg:col-span-7"
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={products} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis
                  dataKey="productName"
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={48}
                />
                <YAxis tickFormatter={(v) => formatCurrency(v, currency, true)} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={54} />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="sales" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={16} />
                <Bar dataKey="profit" name="Profit" fill="#10B981" radius={[4, 4, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Best-Performing Categories"
          subtitle="Category revenue share and profit efficiency"
          className="lg:col-span-5"
        >
          <div className="flex h-[300px] flex-col justify-between">
            <div className="h-[175px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="sales"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {categories.map((c, idx) => (
                      <Cell key={c.name} fill={CAT_COLORS[idx % CAT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currency={currency} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2 text-xs dark:divide-slate-800 dark:border-slate-800">
              {categories.map((c, idx) => (
                <div key={c.name} className="flex items-center justify-between py-2">
                  <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CAT_COLORS[idx % CAT_COLORS.length] }}
                    />
                    <span>{c.name}</span>
                  </span>
                  <span className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                    {formatCurrency(c.sales, currency)} · {c.margin.toFixed(1)}% margin
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Complete Product Ranking Table */}
      <ChartCard
        title="Product Ranking & Unit Economics"
        subtitle="Full SKU leaderboard ordered by total revenue"
        action={
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <PackageCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>{products.length} Active SKUs</span>
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Rank</th>
                <th className="py-2.5 pr-4 font-semibold">Product</th>
                <th className="py-2.5 pr-4 font-semibold">Category</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Units</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Orders</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Revenue</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Profit</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Margin</th>
                <th className="py-2.5 text-right font-semibold">H2 vs H1</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {products.map((prod, idx) => {
                const widthPct = Math.round((prod.sales / maxSales) * 100);
                const trendUp = prod.trendPct >= 0;
                return (
                  <tr
                    key={prod.productName}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 pr-4 font-mono font-semibold text-slate-500 tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {prod.productName}
                      </div>
                      <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${widthPct}%` }}
                          transition={{ duration: 0.5, delay: idx * 0.03 }}
                          className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                        />
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{prod.category}</td>
                    <td className="py-3 pr-4 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {formatNumber(prod.quantity)}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {formatNumber(prod.orders)}
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(prod.sales, currency)}
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(prod.profit, currency)}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatPercent(prod.margin)}
                    </td>
                    <td className="py-3 text-right tabular-nums">
                      <span
                        className={`inline-flex items-center justify-end gap-0.5 font-semibold ${
                          trendUp
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {trendUp ? (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownRight className="h-3.5 w-3.5" />
                        )}
                        <span>{formatPercent(prod.trendPct, true)}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
