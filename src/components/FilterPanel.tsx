import { Calendar, Filter, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { DashboardFilters } from '../types/sales';

interface FilterPanelProps {
  filters: DashboardFilters;
  onChange: (next: DashboardFilters) => void;
  onReset: () => void;
  options: {
    years: string[];
    months: string[];
    regions: string[];
    states: string[];
    categories: string[];
    products: string[];
    channels: string[];
  };
  totalCount: number;
  filteredCount: number;
}

export function FilterPanel({
  filters,
  onChange,
  onReset,
  options,
  totalCount,
  filteredCount,
}: FilterPanelProps) {
  const [expanded, setExpanded] = useState(true);

  const activeFilterCount = [
    filters.dateFrom !== '',
    filters.dateTo !== '',
    filters.year !== 'All',
    filters.month !== 'All',
    filters.region !== 'All',
    filters.state !== 'All',
    filters.category !== 'All',
    filters.productName !== 'All',
    filters.salesChannel !== 'All',
    filters.searchQuery.trim() !== '',
  ].filter(Boolean).length;

  const update = (patch: Partial<DashboardFilters>) => {
    const next = { ...filters, ...patch };
    // Reset state if region changed and current state is no longer valid
    if (patch.region !== undefined && patch.region !== filters.region) {
      next.state = 'All';
    }
    onChange(next);
  };

  const selectCls =
    'h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-blue-400';

  return (
    <section
      aria-label="Dashboard Filters"
      className="no-print rounded-xl border border-slate-200/90 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-2 text-xs font-semibold text-slate-800 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Analytics Filters</span>
          </button>
          <span className="text-xs text-slate-400" aria-hidden="true">
            ·
          </span>
          <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            Showing <strong className="font-semibold text-slate-800 dark:text-slate-200">{filteredCount}</strong> of{' '}
            {totalCount} records
            {activeFilterCount > 0 ? ` (${activeFilterCount} active)` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Clear Filters</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Filter className="h-3 w-3" />
            <span>{expanded ? 'Collapse' : 'Expand'}</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 px-4 py-3.5 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-8 dark:border-slate-800">
          {/* Date From */}
          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <Calendar className="h-3 w-3" />
              <span>From Date</span>
            </label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => update({ dateFrom: e.target.value })}
              className={selectCls}
              aria-label="Filter from date"
            />
          </div>

          {/* Date To */}
          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <Calendar className="h-3 w-3" />
              <span>To Date</span>
            </label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => update({ dateTo: e.target.value })}
              className={selectCls}
              aria-label="Filter to date"
            />
          </div>

          {/* Year */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Year
            </label>
            <select
              value={filters.year}
              onChange={(e) => update({ year: e.target.value })}
              className={selectCls}
              aria-label="Filter by year"
            >
              <option value="All">All Years</option>
              {options.years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Month */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Month
            </label>
            <select
              value={filters.month}
              onChange={(e) => update({ month: e.target.value })}
              className={selectCls}
              aria-label="Filter by month"
            >
              <option value="All">All Months</option>
              {options.months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Region */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Region
            </label>
            <select
              value={filters.region}
              onChange={(e) => update({ region: e.target.value })}
              className={selectCls}
              aria-label="Filter by region"
            >
              <option value="All">All Regions</option>
              {options.regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* State */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              State
            </label>
            <select
              value={filters.state}
              onChange={(e) => update({ state: e.target.value })}
              className={selectCls}
              aria-label="Filter by state"
            >
              <option value="All">All States</option>
              {options.states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => update({ category: e.target.value })}
              className={selectCls}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {options.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Product & Channel stacked or Product */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Product / Channel
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={filters.productName}
                onChange={(e) => update({ productName: e.target.value })}
                className={selectCls}
                aria-label="Filter by product"
              >
                <option value="All">All Products</option>
                {options.products.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                value={filters.salesChannel}
                onChange={(e) => update({ salesChannel: e.target.value })}
                className={selectCls}
                aria-label="Filter by sales channel"
              >
                <option value="All">All Channels</option>
                {options.channels.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
