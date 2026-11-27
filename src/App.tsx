import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  Package,
  RotateCcw,
  Search,
  Settings,
  Sun,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FilterPanel } from './components/FilterPanel';
import { MONTH_NAMES, SAMPLE_SALES_DATA } from './data/sampleSalesData';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CustomersPage } from './pages/CustomersPage';
import { DashboardOverview } from './pages/DashboardOverview';
import { ProductsPage } from './pages/ProductsPage';
import { RegionsPage } from './pages/RegionsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsAndDataPage } from './pages/SettingsAndDataPage';
import { CurrencyCode, DashboardFilters, NavPage, SalesRecord } from './types/sales';
import {
  computeKpis,
  filterSalesRecords,
  generateDataInsights,
} from './utils/analyticsEngine';

const DEFAULT_FILTERS: DashboardFilters = {
  dateFrom: '',
  dateTo: '',
  year: 'All',
  month: 'All',
  region: 'All',
  state: 'All',
  category: 'All',
  productName: 'All',
  salesChannel: 'All',
  searchQuery: '',
};

function getInitialFiltersFromUrl(): DashboardFilters {
  if (typeof window === 'undefined') return DEFAULT_FILTERS;
  const params = new URLSearchParams(window.location.search);
  return {
    ...DEFAULT_FILTERS,
    year: params.get('year') || 'All',
    month: params.get('month') || 'All',
    region: params.get('region') || 'All',
    category: params.get('category') || 'All',
    productName: params.get('product') || 'All',
  };
}

const NAV_ITEMS: Array<{ id: NavPage; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'regions', label: 'Regions', icon: MapPin },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'settings', label: 'Profile & Settings', icon: Settings },
];

const PAGE_TITLES: Record<NavPage, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Executive Overview',
    subtitle: 'Unified revenue, product velocity, regional footprint, and automated business insights',
  },
  analytics: {
    title: 'Deep Analytics',
    subtitle: 'Profit vs revenue dynamics, MoM growth curves, channel mix, and transaction ledger',
  },
  products: {
    title: 'Product Intelligence',
    subtitle: 'SKU leaderboard, top & least sellers, category yield, and margin efficiency',
  },
  customers: {
    title: 'Customer Analytics',
    subtitle: 'Acquisition vs retention cohorts, lifetime value, segmentation, and buying cadence',
  },
  regions: {
    title: 'Regional Performance',
    subtitle: 'Interactive geographical map, country & state drilldown, and regional profit yield',
  },
  reports: {
    title: 'Reports & Export',
    subtitle: 'Download executive PDF briefs, export CSVs, print views, and build custom date reports',
  },
  settings: {
    title: 'Profile, Data & Settings',
    subtitle: 'Import Excel or CSV datasets, customize profile details, and manage display preferences',
  },
};

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [records, setRecords] = useState<SalesRecord[]>(SAMPLE_SALES_DATA);
  const [isCustomDataset, setIsCustomDataset] = useState(false);
  const [datasetName, setDatasetName] = useState('Power BI Reference Retail Dataset (2026)');
  const [isImportingTransition, setIsImportingTransition] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [filters, setFilters] = useState<DashboardFilters>(getInitialFiltersFromUrl);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Extract dynamic filter dropdown options from active dataset
  const filterOptions = useMemo(() => {
    const years = Array.from(new Set(records.map((r) => r.orderDate.slice(0, 4)))).sort();
    const regions = Array.from(new Set(records.map((r) => r.region))).sort();
    const statesPool =
      filters.region === 'All'
        ? records
        : records.filter((r) => r.region === filters.region);
    const states = Array.from(new Set(statesPool.map((r) => r.state))).sort();
    const categories = Array.from(new Set(records.map((r) => r.category))).sort();
    const products = Array.from(new Set(records.map((r) => r.productName))).sort();
    const channels = Array.from(new Set(records.map((r) => r.salesChannel))).sort();

    return {
      years,
      months: MONTH_NAMES,
      regions,
      states,
      categories,
      products,
      channels,
    };
  }, [records, filters.region]);

  const filteredRecords = useMemo(
    () => filterSalesRecords(records, filters),
    [records, filters]
  );

  const kpis = useMemo(() => computeKpis(filteredRecords), [filteredRecords]);
  const insights = useMemo(
    () => generateDataInsights(filteredRecords, currency),
    [filteredRecords, currency]
  );

  const updateFilters = (patch: Partial<DashboardFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleDatasetLoaded = (newRecords: SalesRecord[], name: string) => {
    setIsImportingTransition(true);
    setRecords(newRecords);
    setIsCustomDataset(true);
    setDatasetName(name);
    setFilters(DEFAULT_FILTERS);
    setTimeout(() => setIsImportingTransition(false), 260);
  };

  const handleResetSampleData = () => {
    setIsImportingTransition(true);
    setRecords(SAMPLE_SALES_DATA);
    setIsCustomDataset(false);
    setDatasetName('Power BI Reference Retail Dataset (2026)');
    setFilters(DEFAULT_FILTERS);
    setTimeout(() => setIsImportingTransition(false), 220);
  };

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const showFilterBar = activePage !== 'settings';
  const isDataViewEmpty = filteredRecords.length === 0 && activePage !== 'settings';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#090E1A] dark:text-slate-100">
      {/* Subtle Ambient Background Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-blue-50/70 via-indigo-50/30 to-transparent dark:from-blue-950/25 dark:via-indigo-950/10 dark:to-transparent"
      />

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-60 shrink-0 flex-col border-r border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0C1322] lg:flex">
          {/* Brand Logo */}
          <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5 dark:border-slate-800/80">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
              <BarChart3 className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-white">
              SalesIQ
            </span>
          </div>

          {/* Primary Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Bottom Data Import Callout */}
          <div className="border-t border-slate-100 p-3 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() => handleNavigate('settings')}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Import Excel / CSV</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              />
              <motion.aside
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex w-64 flex-col bg-white dark:bg-[#0C1322]"
              >
                <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                      <BarChart3 className="h-4 w-4" />
                    </div>
                    <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      SalesIQ
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-4">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                          active
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-[#0C1322]/90">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white">SalesIQ</span>
                <span aria-hidden="true">/</span>
                <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                  {NAV_ITEMS.find((n) => n.id === activePage)?.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Live Search */}
              <div className="relative hidden sm:block">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={filters.searchQuery}
                  onChange={(e) => updateFilters({ searchQuery: e.target.value })}
                  placeholder="Search orders, SKUs, buyers..."
                  aria-label="Search sales data"
                  className="h-9 w-48 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 outline-none transition-all focus:w-64 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-400"
                />
              </div>

              {/* Light / Dark Toggle */}
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-400" />
                )}
              </button>

              {/* Profile Button */}
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                aria-label="Open profile and settings"
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white py-1 pl-1 pr-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {!avatarFailed ? (
                  <img
                    src="/src/assets/images/avatar_executive_analyst_1795773699571.jpg"
                    alt="Analyst profile"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-7 w-7 rounded-md object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white">
                    <User className="h-3.5 w-3.5" />
                  </span>
                )}
                <span className="hidden md:inline">Claire Mercer</span>
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6">
            {/* Page Heading */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {PAGE_TITLES[activePage].title}
                </h1>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                  {PAGE_TITLES[activePage].subtitle}
                </p>
              </div>
              <div className="no-print flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Dataset:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{datasetName}</span>
              </div>
            </div>

            {/* Dynamic Filter Bar */}
            {showFilterBar && (
              <FilterPanel
                filters={filters}
                onChange={setFilters}
                onReset={resetFilters}
                options={filterOptions}
                totalCount={records.length}
                filteredCount={filteredRecords.length}
              />
            )}

            {/* Empty State when filters exclude all rows */}
            {isDataViewEmpty ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <Search className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                  No matching sales records
                </h2>
                <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  Your current filter combination returned zero transactions. Reset filters to restore the full analytics view.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activePage === 'dashboard' && (
                    <DashboardOverview
                      records={filteredRecords}
                      kpis={kpis}
                      insights={insights}
                      currency={currency}
                      filters={filters}
                      onUpdateFilters={updateFilters}
                      onNavigate={handleNavigate}
                      loading={isImportingTransition}
                    />
                  )}
                  {activePage === 'analytics' && (
                    <AnalyticsPage records={filteredRecords} currency={currency} />
                  )}
                  {activePage === 'products' && (
                    <ProductsPage records={filteredRecords} currency={currency} />
                  )}
                  {activePage === 'customers' && (
                    <CustomersPage records={filteredRecords} currency={currency} />
                  )}
                  {activePage === 'regions' && (
                    <RegionsPage
                      records={filteredRecords}
                      currency={currency}
                      filters={filters}
                      onUpdateFilters={updateFilters}
                    />
                  )}
                  {activePage === 'reports' && (
                    <ReportsPage
                      allRecords={records}
                      filteredRecords={filteredRecords}
                      kpis={kpis}
                      insights={insights}
                      currency={currency}
                      filters={filters}
                    />
                  )}
                  {activePage === 'settings' && (
                    <SettingsAndDataPage
                      records={records}
                      isCustomDataset={isCustomDataset}
                      datasetName={datasetName}
                      onDatasetLoaded={handleDatasetLoaded}
                      onResetSampleData={handleResetSampleData}
                      theme={theme}
                      onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                      currency={currency}
                      onChangeCurrency={setCurrency}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
