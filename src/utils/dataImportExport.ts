import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CurrencyCode, DataInsight, SalesRecord } from '../types/sales';
import {
  computeGroupedMetrics,
  computeProductMetrics,
  KpiSummary,
} from './analyticsEngine';
import { formatCurrency, formatNumber, formatPercent } from './formatters';

const COLUMN_ALIASES: Record<keyof SalesRecord, string[]> = {
  orderId: ['order id', 'orderid', 'order_id', 'id', 'invoice', 'transaction id'],
  orderDate: ['order date', 'orderdate', 'order_date', 'date', 'created at', 'timestamp'],
  productName: ['product name', 'productname', 'product_name', 'product', 'item', 'sku'],
  category: ['category', 'product category', 'dept', 'department'],
  customerName: ['customer name', 'customername', 'customer_name', 'customer', 'client', 'buyer'],
  customerSegment: ['customer segment', 'segment', 'tier', 'customer_segment'],
  country: ['country', 'nation'],
  region: ['region', 'territory', 'area', 'zone'],
  state: ['state', 'province', 'city'],
  salesChannel: ['sales channel', 'channel', 'sales_channel', 'source'],
  quantity: ['quantity', 'qty', 'units', 'count'],
  sales: ['sales', 'revenue', 'amount', 'total', 'total sales', 'sum of sales'],
  profit: ['profit', 'net profit', 'margin amount', 'earnings'],
  paymentMethod: ['payment method', 'payment', 'payment_method', 'payment type'],
};

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
}

function findColumnValue(row: Record<string, unknown>, field: keyof SalesRecord): unknown {
  const aliases = COLUMN_ALIASES[field];
  const entries = Object.entries(row);
  for (const [key, val] of entries) {
    const norm = normalizeHeader(key);
    if (aliases.includes(norm)) return val;
  }
  return undefined;
}

function parseExcelOrStringDate(raw: unknown): string {
  if (raw instanceof Date && !isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10);
  }
  if (typeof raw === 'number' && raw > 25000 && raw < 75000) {
    // Excel serial date
    const utcDays = Math.floor(raw - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  }
  return '2026-01-15';
}

function parseNumberSafe(raw: unknown, fallback = 0): number {
  if (typeof raw === 'number' && !isNaN(raw)) return raw;
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/[$,€£₹,\s]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? fallback : num;
  }
  return fallback;
}

export async function parseSalesFile(file: File): Promise<{
  records: SalesRecord[];
  warnings: string[];
}> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('The uploaded workbook contains no readable sheets.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  if (rawRows.length === 0) {
    throw new Error('The uploaded file has no data rows.');
  }

  const warnings: string[] = [];
  const sampleRow = rawRows[0];
  if (findColumnValue(sampleRow, 'sales') === undefined) {
    warnings.push('No "Sales" column detected — defaulted missing values to 0.');
  }
  if (findColumnValue(sampleRow, 'orderDate') === undefined) {
    warnings.push('No "Order Date" column detected — assigned default 2026 dates.');
  }

  const validSegments = ['Enterprise', 'Mid-Market', 'SMB', 'Consumer'] as const;

  const records: SalesRecord[] = rawRows
    .map((row, idx) => {
      const sales = parseNumberSafe(findColumnValue(row, 'sales'), 0);
      const qty = Math.max(1, Math.round(parseNumberSafe(findColumnValue(row, 'quantity'), 1)));
      const rawProfit = findColumnValue(row, 'profit');
      const profit =
        rawProfit !== undefined && rawProfit !== ''
          ? parseNumberSafe(rawProfit, sales * 0.16)
          : Math.round(sales * 0.16 * 100) / 100;

      const rawSeg = String(findColumnValue(row, 'customerSegment') || 'Consumer').trim();
      const customerSegment = validSegments.includes(rawSeg as (typeof validSegments)[number])
        ? (rawSeg as SalesRecord['customerSegment'])
        : 'Consumer';

      return {
        orderId: String(findColumnValue(row, 'orderId') || `IMP-${1001 + idx}`),
        orderDate: parseExcelOrStringDate(findColumnValue(row, 'orderDate')),
        productName: String(findColumnValue(row, 'productName') || 'General Product').trim(),
        category: String(findColumnValue(row, 'category') || 'General').trim(),
        customerName: String(findColumnValue(row, 'customerName') || `Customer ${idx + 1}`).trim(),
        customerSegment,
        country: String(findColumnValue(row, 'country') || 'United States').trim(),
        region: String(findColumnValue(row, 'region') || 'North').trim(),
        state: String(findColumnValue(row, 'state') || 'New York').trim(),
        salesChannel: String(findColumnValue(row, 'salesChannel') || 'Online Store').trim(),
        quantity: qty,
        sales,
        profit,
        paymentMethod: String(findColumnValue(row, 'paymentMethod') || 'Credit Card').trim(),
      };
    })
    .filter((r) => r.sales > 0 || r.quantity > 0);

  if (records.length === 0) {
    throw new Error('Could not parse any valid sales records from this file.');
  }

  return { records, warnings };
}

export function exportToCsv(records: SalesRecord[], filename = 'salesiq-export.csv') {
  const headers = [
    'Order ID',
    'Order Date',
    'Product Name',
    'Category',
    'Customer Name',
    'Customer Segment',
    'Country',
    'Region',
    'State',
    'Sales Channel',
    'Quantity',
    'Sales',
    'Profit',
    'Payment Method',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) =>
    [
      r.orderId,
      r.orderDate,
      r.productName,
      r.category,
      r.customerName,
      r.customerSegment,
      r.country,
      r.region,
      r.state,
      r.salesChannel,
      r.quantity,
      r.sales.toFixed(2),
      r.profit.toFixed(2),
      r.paymentMethod,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadCsvTemplate() {
  const sampleRows: SalesRecord[] = [
    {
      orderId: 'ORD-5001',
      orderDate: '2026-11-12',
      productName: 'Phone',
      category: 'Electronics',
      customerName: 'Apex Retail Group',
      customerSegment: 'Enterprise',
      country: 'United States',
      region: 'South',
      state: 'Texas',
      salesChannel: 'Online Store',
      quantity: 3,
      sales: 2370,
      profit: 462.15,
      paymentMethod: 'Credit Card',
    },
    {
      orderId: 'ORD-5002',
      orderDate: '2026-11-14',
      productName: 'Table',
      category: 'Furniture',
      customerName: 'Vanguard Workspace Co.',
      customerSegment: 'Mid-Market',
      country: 'United States',
      region: 'North',
      state: 'New York',
      salesChannel: 'Direct Sales',
      quantity: 2,
      sales: 1060,
      profit: 153.7,
      paymentMethod: 'Bank Transfer',
    },
  ];
  exportToCsv(sampleRows, 'salesiq-import-template.csv');
}

export function exportToPdfReport(params: {
  title: string;
  records: SalesRecord[];
  kpis: KpiSummary;
  insights: DataInsight[];
  currency: CurrencyCode;
  filterSummary: string;
}) {
  const { title, records, kpis, insights, currency, filterSummary } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

  // Brand header
  doc.setFillColor(11, 18, 33);
  doc.rect(0, 0, 595, 78, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text('SalesIQ Executive Report', 40, 36);
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text(`${title}  |  Generated ${new Date().toLocaleDateString()}`, 40, 56);

  // Filter Context
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(9);
  doc.text(`Active Scope: ${filterSummary}`, 40, 98);

  // KPI Summary Table
  autoTable(doc, {
    startY: 112,
    head: [['Metric', 'Value', 'Period Trend']],
    body: [
      ['Total Revenue', formatCurrency(kpis.totalRevenue, currency), formatPercent(kpis.growth.revenue, true)],
      ['Total Profit', formatCurrency(kpis.totalProfit, currency), formatPercent(kpis.growth.profit, true)],
      ['Profit Margin', formatPercent(kpis.profitMargin), `${kpis.growth.margin >= 0 ? '+' : ''}${kpis.growth.margin.toFixed(1)} pts`],
      ['Total Units Sold', formatNumber(kpis.totalUnits), formatPercent(kpis.growth.units, true)],
      ['Total Orders', formatNumber(kpis.totalOrders), formatPercent(kpis.growth.orders, true)],
      ['Average Order Value', formatCurrency(kpis.averageOrderValue, currency), formatPercent(kpis.growth.aov, true)],
    ],
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9 },
  });

  // Regional Breakdown
  const regions = computeGroupedMetrics(records, 'region');
  const afterKpiY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 20;
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Regional Performance', 40, afterKpiY);

  autoTable(doc, {
    startY: afterKpiY + 8,
    head: [['Region', 'Revenue', 'Profit', 'Margin', 'Share']],
    body: regions.map((r) => [
      r.name,
      formatCurrency(r.sales, currency),
      formatCurrency(r.profit, currency),
      formatPercent(r.margin),
      formatPercent(r.share),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42] },
    styles: { fontSize: 9 },
  });

  // Top Products
  const products = computeProductMetrics(records).slice(0, 10);
  const afterRegionY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 20;
  doc.setFontSize(12);
  doc.text('Top Products by Revenue', 40, afterRegionY);

  autoTable(doc, {
    startY: afterRegionY + 8,
    head: [['Product', 'Category', 'Units', 'Revenue', 'Profit', 'Margin']],
    body: products.map((p) => [
      p.productName,
      p.category,
      formatNumber(p.quantity),
      formatCurrency(p.sales, currency),
      formatCurrency(p.profit, currency),
      formatPercent(p.margin),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42] },
    styles: { fontSize: 8.5 },
  });

  // Insights page if needed
  if (insights.length > 0) {
    doc.addPage();
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text('AI Business Insights & Recommendations', 40, 44);
    autoTable(doc, {
      startY: 56,
      head: [['Focus Area', 'Finding', 'Key Metric', 'Recommended Action']],
      body: insights.map((i) => [i.category, i.title, i.metric, i.recommendation]),
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] },
      styles: { fontSize: 8.5, cellPadding: 6 },
      columnStyles: { 3: { cellWidth: 180 } },
    });
  }

  doc.save(`salesiq-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
