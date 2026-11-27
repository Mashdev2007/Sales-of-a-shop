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
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CurrencyCode, DashboardFilters, DataInsight, NavPage, SalesRecord } from '../types/sales';
import {
  computeGroupedMetrics,
  computeMonthlySeries,
  computeProductMetrics,
  KpiSummary,
} from '../utils/analyticsEngine';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { AiInsightsPanel } from '../components/AiInsightsPanel';
import { ChartCard } from '../components/ChartCard';
import { ChartTooltip, ProfitGauge } from '../components/ChartHelpers';
import { KpiCardsRow } from '../components/KpiCardsRow';
import { RegionalGeoMap } from '../components/RegionalGeoMap';

interface DashboardOverviewProps {
  records: SalesRecord[];
  kpis: KpiSummary;
  insights: DataInsight[];
  currency: CurrencyCode;
  filters: DashboardFilters;
  onUpdateFilters: (patch: Partial<DashboardFilters>) => void;
  onNavigate: (page: NavPage) => void;
  loading?: boolean;
}

const REGION_COLORS: Record<string, string> = {
  South: '#0EA5E9',
  North: '#1E3A8A',
  West: '#EA580C',
  East: '#7C3AED',
};

const PALETTE = ['#2563EB', '#6366F1', '#0EA5E9', '#8B5CF6', '#10B981', '#F59E0B'];

export function DashboardOverview({
  records,
  kpis,
  insights,
  currency,
  filters,
  onUpdateFilters,
  onNavigate,
  loading,
}: DashboardOverviewProps) {
  const monthlyData = computeMonthlySeries(records);
  const topProducts = computeProductMetrics(records).slice(0, 10);
  const regions = computeGroupedMetrics(records, 'region');
  const states = computeGroupedMetrics(records, 'state');
  const categories = computeGroupedMetrics(records, 'category');
  const paymentMethods = computeGroupedMetrics(records, 'paymentMethod');

  return (
    <div className="space-y-6">
      {/* 6 KPI Cards Strip */}
      <KpiCardsRow kpis={kpis} currency={currency} loading={loading} />

      {/* AI Business Insights */}
      <AiInsightsPanel
        insights={insights}
        onNavigate={(page) => onNavigate(page)}
      />

      {/* Row 1: Revenue Trend + Profit Gauge + Profit vs Revenue */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          title="Revenue Trend"
          subtitle="Monthly revenue trajectory across active selection"
          className="lg:col-span-5"
          delay={0.05}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis
                  dataKey="shortMonth"
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCurrency(v, currency, true)}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="sales"
                  name="Revenue"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#2563EB', strokeWidth: 0 }}
                  activeDot={{ r: 5.5, strokeWidth: 2, stroke: '#fff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Total Profit vs Revenue"
          subtitle="Power BI-style net profit yield against gross sales"
          className="lg:col-span-3"
          delay={0.1}
        >
          <ProfitGauge
            profit={kpis.totalProfit}
            revenue={kpis.totalRevenue}
            currency={currency}
          />
        </ChartCard>

        <ChartCard
          title="Profit vs Revenue"
          subtitle="Monthly revenue bars with net profit curve"
          className="lg:col-span-4"
          delay={0.15}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis
                  dataKey="shortMonth"
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCurrency(v, currency, true)}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="sales"
                  name="Revenue"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                  barSize={14}
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Profit"
                  stroke="#10B981"
                  strokeWidth={2.2}
                  dot={{ r: 2.5, fill: '#10B981' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 2: Top 10 Products + Monthly Sales (Direct Power BI Reference Alignment) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          title="Top 10 Products"
          subtitle="Sum of Sales by Product Name (click bar to filter)"
          className="lg:col-span-6"
          delay={0.15}
          action={
            filters.productName !== 'All' ? (
              <button
                type="button"
                onClick={() => onUpdateFilters({ productName: 'All' })}
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Reset product
              </button>
            ) : undefined
          }
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topProducts}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis
                  type="number"
                  tickFormatter={(v) => formatCurrency(v, currency, true)}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  dataKey="productName"
                  type="category"
                  width={84}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Bar
                  dataKey="sales"
                  name="Sales"
                  radius={[0, 4, 4, 0]}
                  barSize={16}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    const pName = (entry?.payload as { productName?: string } | undefined)?.productName;
                    if (pName) {
                      onUpdateFilters({
                        productName: filters.productName === pName ? 'All' : pName,
                      });
                    }
                  }}
                >
                  {topProducts.map((entry, idx) => (
                    <Cell
                      key={entry.productName}
                      fill={
                        filters.productName === 'All' ||
                        filters.productName === entry.productName
                          ? idx < 3
                            ? '#2563EB'
                            : '#3B82F6'
                          : '#CBD5E1'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Monthly Sales"
          subtitle="Sum of Sales by Month (click column to filter)"
          className="lg:col-span-6"
          delay={0.2}
          action={
            filters.month !== 'All' ? (
              <button
                type="button"
                onClick={() => onUpdateFilters({ month: 'All' })}
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Reset month
              </button>
            ) : undefined
          }
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis
                  dataKey="shortMonth"
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCurrency(v, currency, true)}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Bar
                  dataKey="sales"
                  name="Sales"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    const mName = (entry?.payload as { month?: string } | undefined)?.month;
                    if (mName) {
                      onUpdateFilters({
                        month: filters.month === mName ? 'All' : mName,
                      });
                    }
                  }}
                >
                  {monthlyData.map((entry) => (
                    <Cell
                      key={entry.month}
                      fill={
                        filters.month === 'All' || filters.month === entry.month
                          ? '#2563EB'
                          : '#94A3B8'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 3: Sales by Region Donut + Sales by Category Donut + Sales by Payment Method Pie */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <ChartCard
          title="Sales by Region"
          subtitle="Regional revenue distribution & share"
          delay={0.2}
        >
          <div className="flex flex-col items-center sm:flex-row sm:items-center sm:justify-between">
            <div className="h-[230px] w-full sm:w-3/5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={regions}
                    dataKey="sales"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={3}
                    onClick={(entry) => {
                      if (entry?.name) {
                        onUpdateFilters({
                          region: filters.region === entry.name ? 'All' : String(entry.name),
                          state: 'All',
                        });
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {regions.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={REGION_COLORS[entry.name] || PALETTE[idx % PALETTE.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currency={currency} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 w-full space-y-2 sm:mt-0 sm:w-2/5">
              {regions.map((r, idx) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() =>
                    onUpdateFilters({
                      region: filters.region === r.name ? 'All' : r.name,
                      state: 'All',
                    })
                  }
                  className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: REGION_COLORS[r.name] || PALETTE[idx % PALETTE.length],
                      }}
                    />
                    <span className="font-medium">{r.name}</span>
                  </span>
                  <span className="font-mono text-slate-900 tabular-nums dark:text-white">
                    {r.share.toFixed(1)}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Sales by Category"
          subtitle="Revenue mix across product categories"
          delay={0.25}
        >
          <div className="flex flex-col items-center sm:flex-row sm:items-center sm:justify-between">
            <div className="h-[230px] w-full sm:w-3/5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="sales"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {categories.map((entry, idx) => (
                      <Cell key={entry.name} fill={PALETTE[idx % PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currency={currency} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 w-full space-y-2 sm:mt-0 sm:w-2/5">
              {categories.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() =>
                    onUpdateFilters({
                      category: filters.category === c.name ? 'All' : c.name,
                    })
                  }
                  className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="flex items-center gap-2 truncate text-slate-700 dark:text-slate-300">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                    />
                    <span className="truncate font-medium">{c.name}</span>
                  </span>
                  <span className="font-mono text-slate-900 tabular-nums dark:text-white">
                    {c.share.toFixed(1)}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Sales by Payment Method"
          subtitle="Checkout share by payment instrument"
          delay={0.3}
        >
          <div className="flex flex-col items-center sm:flex-row sm:items-center sm:justify-between">
            <div className="h-[230px] w-full sm:w-3/5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethods}
                    dataKey="sales"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {paymentMethods.map((entry, idx) => (
                      <Cell key={entry.name} fill={PALETTE[idx % PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip currency={currency} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 w-full space-y-2 sm:mt-0 sm:w-2/5">
              {paymentMethods.map((p, idx) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between px-1.5 py-0.5 text-xs"
                >
                  <span className="flex items-center gap-2 truncate text-slate-700 dark:text-slate-300">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                    />
                    <span className="truncate">{p.name}</span>
                  </span>
                  <span className="font-mono text-slate-900 tabular-nums dark:text-white">
                    {formatNumber(p.orders)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Row 4: Interactive Regional Geographical Map + Monthly Growth Area */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          title="Regional Sales Map"
          subtitle="Interactive geographical footprint across hubs and states"
          className="lg:col-span-7"
          delay={0.3}
          action={
            <button
              type="button"
              onClick={() => onNavigate('regions')}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Open Regional View
            </button>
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
          title="Monthly Growth"
          subtitle="Cumulative revenue & order volume momentum"
          className="lg:col-span-5"
          delay={0.35}
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="growth-area-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.2)" />
                <XAxis
                  dataKey="shortMonth"
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCurrency(v, currency, true)}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Area
                  type="monotone"
                  dataKey="sales"
                  name="Monthly Revenue"
                  stroke="#6366F1"
                  strokeWidth={2.5}
                  fill="url(#growth-area-fill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
