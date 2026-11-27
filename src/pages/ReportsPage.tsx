import {
  Check,
  Copy,
  FileDown,
  FileSpreadsheet,
  Link2,
  Printer,
  Share2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ChartCard } from '../components/ChartCard';
import { CurrencyCode, DashboardFilters, DataInsight, SalesRecord } from '../types/sales';
import { computeKpis, generateDataInsights, KpiSummary } from '../utils/analyticsEngine';
import { exportToCsv, exportToPdfReport } from '../utils/dataImportExport';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface ReportsPageProps {
  allRecords: SalesRecord[];
  filteredRecords: SalesRecord[];
  kpis: KpiSummary;
  insights: DataInsight[];
  currency: CurrencyCode;
  filters: DashboardFilters;
}

export function ReportsPage({
  allRecords,
  filteredRecords,
  kpis,
  insights,
  currency,
  filters,
}: ReportsPageProps) {
  const [reportTitle, setReportTitle] = useState('Executive Sales Performance Brief');
  const [customStart, setCustomStart] = useState(filters.dateFrom || '2026-01-01');
  const [customEnd, setCustomEnd] = useState(filters.dateTo || '2026-12-31');
  const [copiedType, setCopiedType] = useState<'summary' | 'link' | null>(null);

  const customRecords = useMemo(() => {
    return allRecords.filter((r) => {
      if (customStart && r.orderDate < customStart) return false;
      if (customEnd && r.orderDate > customEnd) return false;
      return true;
    });
  }, [allRecords, customStart, customEnd]);

  const customKpis = useMemo(() => computeKpis(customRecords), [customRecords]);
  const customInsights = useMemo(
    () => generateDataInsights(customRecords, currency),
    [customRecords, currency]
  );

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (filters.year !== 'All') parts.push(`Year: ${filters.year}`);
    if (filters.month !== 'All') parts.push(`Month: ${filters.month}`);
    if (filters.region !== 'All') parts.push(`Region: ${filters.region}`);
    if (filters.state !== 'All') parts.push(`State: ${filters.state}`);
    if (filters.category !== 'All') parts.push(`Category: ${filters.category}`);
    if (filters.productName !== 'All') parts.push(`Product: ${filters.productName}`);
    if (filters.salesChannel !== 'All') parts.push(`Channel: ${filters.salesChannel}`);
    return parts.length > 0 ? parts.join(' · ') : 'Full Active Dataset';
  }, [filters]);

  const handleCopySummary = async () => {
    const summaryText = [
      `SalesIQ Report — ${reportTitle}`,
      `Scope: ${activeFilterSummary} (${filteredRecords.length} records)`,
      `Total Revenue: ${formatCurrency(kpis.totalRevenue, currency)}`,
      `Total Profit: ${formatCurrency(kpis.totalProfit, currency)} (${formatPercent(kpis.profitMargin)} margin)`,
      `Units Sold: ${formatNumber(kpis.totalUnits)} | Orders: ${formatNumber(kpis.totalOrders)}`,
      `Avg Order Value: ${formatCurrency(kpis.averageOrderValue, currency)}`,
      '',
      'Key Insights:',
      ...insights.slice(0, 4).map((i) => `- ${i.title} (${i.metric})`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedType('summary');
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleCopyShareLink = async () => {
    const params = new URLSearchParams();
    if (filters.year !== 'All') params.set('year', filters.year);
    if (filters.month !== 'All') params.set('month', filters.month);
    if (filters.region !== 'All') params.set('region', filters.region);
    if (filters.category !== 'All') params.set('category', filters.category);
    if (filters.productName !== 'All') params.set('product', filters.productName);
    const shareUrl = `${window.location.origin}${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedType('link');
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Export & Share Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() =>
            exportToPdfReport({
              title: reportTitle,
              records: filteredRecords,
              kpis,
              insights,
              currency,
              filterSummary: activeFilterSummary,
            })
          }
          className="flex flex-col items-start justify-between rounded-xl border border-slate-200/90 bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-blue-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
            <FileDown className="h-4 w-4" />
          </span>
          <div className="mt-4">
            <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Download PDF Report
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Multi-section executive summary with KPIs, regions, products & insights.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => exportToCsv(filteredRecords)}
          className="flex flex-col items-start justify-between rounded-xl border border-slate-200/90 bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-emerald-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
            <FileSpreadsheet className="h-4 w-4" />
          </span>
          <div className="mt-4">
            <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Export Filtered CSV
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Download all {formatNumber(filteredRecords.length)} active records for Excel or BI tools.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex flex-col items-start justify-between rounded-xl border border-slate-200/90 bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-indigo-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
            <Printer className="h-4 w-4" />
          </span>
          <div className="mt-4">
            <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Print Dashboard
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Clean print-ready view omitting navigation chrome for client meetings.
            </p>
          </div>
        </button>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400">
              <Share2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Share Report Snapshot
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {copiedType === 'summary' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied Brief</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Brief</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copiedType === 'link' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Date-Based Report Builder */}
      <ChartCard
        title="Custom Date-Based Report Builder"
        subtitle="Select a custom date window to preview metrics and generate a scoped PDF or CSV export"
      >
        <div className="grid grid-cols-1 gap-4 border-b border-slate-100 pb-5 md:grid-cols-4 dark:border-slate-800">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
              Report Title
            </label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
              Start Date
            </label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
              End Date
            </label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Custom Range Preview Summary */}
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Scoped Revenue</div>
            <div className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {formatCurrency(customKpis.totalRevenue, currency)}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Scoped Profit</div>
            <div className="mt-1 font-display text-lg font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatCurrency(customKpis.totalProfit, currency)}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Orders / Units</div>
            <div className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {formatNumber(customKpis.totalOrders)} / {formatNumber(customKpis.totalUnits)}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Profit Margin</div>
            <div className="mt-1 font-display text-lg font-bold text-blue-600 tabular-nums dark:text-blue-400">
              {formatPercent(customKpis.profitMargin)}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {formatNumber(customRecords.length)} matching records between {customStart || 'start'} and{' '}
            {customEnd || 'end'}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={customRecords.length === 0}
              onClick={() =>
                exportToCsv(customRecords, `salesiq-${customStart}-to-${customEnd}.csv`)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Export Range CSV</span>
            </button>
            <button
              type="button"
              disabled={customRecords.length === 0}
              onClick={() =>
                exportToPdfReport({
                  title: `${reportTitle} (${customStart} to ${customEnd})`,
                  records: customRecords,
                  kpis: customKpis,
                  insights: customInsights,
                  currency,
                  filterSummary: `Custom Range: ${customStart} to ${customEnd}`,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-40"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Download Range PDF</span>
            </button>
          </div>
        </div>
      </ChartCard>
    </div>
  );
}
