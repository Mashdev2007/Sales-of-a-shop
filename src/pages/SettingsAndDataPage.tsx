import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  Moon,
  RotateCcw,
  Sun,
  UploadCloud,
  User,
} from 'lucide-react';
import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { ChartCard } from '../components/ChartCard';
import { CurrencyCode, SalesRecord } from '../types/sales';
import { downloadCsvTemplate, parseSalesFile } from '../utils/dataImportExport';
import { formatNumber } from '../utils/formatters';

interface SettingsAndDataPageProps {
  records: SalesRecord[];
  isCustomDataset: boolean;
  datasetName: string;
  onDatasetLoaded: (records: SalesRecord[], name: string) => void;
  onResetSampleData: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
}

const SUPPORTED_COLUMNS = [
  'Order ID',
  'Order Date',
  'Product Name',
  'Category',
  'Customer Name',
  'Region',
  'State',
  'Quantity',
  'Sales',
  'Profit',
  'Payment Method',
];

export function SettingsAndDataPage({
  records,
  isCustomDataset,
  datasetName,
  onDatasetLoaded,
  onResetSampleData,
  theme,
  onToggleTheme,
  currency,
  onChangeCurrency,
}: SettingsAndDataPageProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [profileName, setProfileName] = useState('Claire Mercer');
  const [profileRole, setProfileRole] = useState('Director of Revenue Analytics');
  const [profileCompany, setProfileCompany] = useState('SalesIQ Commerce Group');

  const processFile = async (file: File) => {
    setError(null);
    setWarnings([]);
    setSuccessMsg(null);
    setParsing(true);

    try {
      const result = await parseSalesFile(file);
      onDatasetLoaded(result.records, file.name);
      setWarnings(result.warnings);
      setSuccessMsg(
        `Successfully imported ${formatNumber(result.records.length)} records from "${file.name}". All KPIs, charts, and insights updated.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to parse file. Please upload a valid .csv, .xlsx, or .xls file.'
      );
    } finally {
      setParsing(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-6">
      {/* Excel / CSV Data Integration */}
      <ChartCard
        title="Data Source & Excel / CSV Import"
        subtitle="Upload real sales spreadsheets (.xlsx, .xls, .csv) to dynamically recalculate every KPI, chart, and AI insight"
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadCsvTemplate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Sample CSV Template</span>
            </button>
            {isCustomDataset && (
              <button
                type="button"
                onClick={() => {
                  onResetSampleData();
                  setSuccessMsg('Restored built-in Power BI calibrated sample dataset.');
                  setError(null);
                  setWarnings([]);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore Sample Data</span>
              </button>
            )}
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                dragging
                  ? 'border-blue-500 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                  : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/30 dark:hover:border-blue-500'
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
                {parsing
                  ? 'Parsing spreadsheet rows...'
                  : 'Drop your Excel (.xlsx, .xls) or CSV file here'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Or click to browse from your computer · Automatic column detection enabled
              </p>
            </div>

            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <div>{successMsg}</div>
                  {warnings.length > 0 && (
                    <ul className="mt-1 list-disc pl-4 opacity-90">
                      {warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-slate-50 p-4 lg:col-span-5 dark:bg-slate-800/50">
            <div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                  <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Active Dataset</span>
                </span>
                <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                  {formatNumber(records.length)} rows
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Source: <strong className="text-slate-800 dark:text-slate-200">{datasetName}</strong>
              </p>

              <div className="mt-4 border-t border-slate-200/80 pt-3 dark:border-slate-700/80">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Supported Columns
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {SUPPORTED_COLUMNS.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-4 text-[11px] text-slate-500 dark:text-slate-400">
              All calculations run locally in your browser with zero data uploaded to external servers.
            </div>
          </div>
        </div>
      </ChartCard>

      {/* Profile & Display Preferences */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          title="Analyst Profile"
          subtitle="Executive identity used in exported PDF briefs and shared reports"
          className="lg:col-span-7"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="shrink-0">
              {!avatarFailed ? (
                <img
                  src="/src/assets/images/avatar_executive_analyst_1795773699571.jpg"
                  alt="Claire Mercer, Director of Revenue Analytics"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-20 w-20 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                  <User className="h-8 w-8" />
                </div>
              )}
            </div>

            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Role Title
                </label>
                <input
                  type="text"
                  value={profileRole}
                  onChange={(e) => setProfileRole(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Organization
                </label>
                <input
                  type="text"
                  value={profileCompany}
                  onChange={(e) => setProfileCompany(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Workspace Preferences"
          subtitle="Theme appearance and display currency conversion"
          className="lg:col-span-5"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/60">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Appearance Mode
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Currently using {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span>Switch to Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Switch to Dark</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/60">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Display Currency
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Applies across all charts, KPIs, and PDFs
                </div>
              </div>
              <select
                value={currency}
                onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
              </select>
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
