import { DashboardFilters, DataInsight, SalesRecord } from '../types/sales';
import { formatCurrency } from './formatters';
import { CurrencyCode } from '../types/sales';

const MONTH_ORDER = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function filterSalesRecords(
  records: SalesRecord[],
  filters: DashboardFilters
): SalesRecord[] {
  const q = filters.searchQuery.trim().toLowerCase();

  return records.filter((r) => {
    if (filters.dateFrom && r.orderDate < filters.dateFrom) return false;
    if (filters.dateTo && r.orderDate > filters.dateTo) return false;

    if (filters.year !== 'All') {
      const y = r.orderDate.slice(0, 4);
      if (y !== filters.year) return false;
    }

    if (filters.month !== 'All') {
      const mIdx = parseInt(r.orderDate.slice(5, 7), 10) - 1;
      const mName = MONTH_ORDER[mIdx] || '';
      if (mName !== filters.month) return false;
    }

    if (filters.region !== 'All' && r.region !== filters.region) return false;
    if (filters.state !== 'All' && r.state !== filters.state) return false;
    if (filters.category !== 'All' && r.category !== filters.category) return false;
    if (filters.productName !== 'All' && r.productName !== filters.productName) return false;
    if (filters.salesChannel !== 'All' && r.salesChannel !== filters.salesChannel) return false;

    if (q) {
      const match =
        r.orderId.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });
}

export interface KpiSummary {
  totalRevenue: number;
  totalUnits: number;
  totalProfit: number;
  profitMargin: number;
  totalOrders: number;
  averageOrderValue: number;
  growth: {
    revenue: number;
    units: number;
    profit: number;
    margin: number;
    orders: number;
    aov: number;
  };
  sparklines: {
    revenue: number[];
    units: number[];
    profit: number[];
    margin: number[];
    orders: number[];
    aov: number[];
  };
}

export function computeKpis(records: SalesRecord[]): KpiSummary {
  if (records.length === 0) {
    return {
      totalRevenue: 0,
      totalUnits: 0,
      totalProfit: 0,
      profitMargin: 0,
      totalOrders: 0,
      averageOrderValue: 0,
      growth: { revenue: 0, units: 0, profit: 0, margin: 0, orders: 0, aov: 0 },
      sparklines: { revenue: [], units: [], profit: [], margin: [], orders: [], aov: [] },
    };
  }

  const totalRevenue = records.reduce((s, r) => s + r.sales, 0);
  const totalUnits = records.reduce((s, r) => s + r.quantity, 0);
  const totalProfit = records.reduce((s, r) => s + r.profit, 0);
  const totalOrders = new Set(records.map((r) => r.orderId)).size;
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Compute period-over-period growth using chronological split of active buckets
  const monthly = computeMonthlySeries(records).filter((m) => m.orders > 0);

  let revGrowth = 0;
  let unitsGrowth = 0;
  let profitGrowth = 0;
  let marginGrowth = 0;
  let ordersGrowth = 0;
  let aovGrowth = 0;

  if (monthly.length >= 2) {
    const mid = Math.floor(monthly.length / 2);
    const firstHalf = monthly.slice(0, mid);
    const secondHalf = monthly.slice(mid);

    const sumBucket = (arr: typeof monthly) => {
      const rev = arr.reduce((s, x) => s + x.sales, 0);
      const prof = arr.reduce((s, x) => s + x.profit, 0);
      const qty = arr.reduce((s, x) => s + x.quantity, 0);
      const ord = arr.reduce((s, x) => s + x.orders, 0);
      return {
        rev,
        prof,
        qty,
        ord,
        margin: rev > 0 ? (prof / rev) * 100 : 0,
        aov: ord > 0 ? rev / ord : 0,
      };
    };

    const p1 = sumBucket(firstHalf);
    const p2 = sumBucket(secondHalf);

    const pct = (curr: number, prev: number) =>
      prev > 0 ? ((curr - prev) / prev) * 100 : curr > 0 ? 100 : 0;

    revGrowth = pct(p2.rev, p1.rev);
    unitsGrowth = pct(p2.qty, p1.qty);
    profitGrowth = pct(p2.prof, p1.prof);
    marginGrowth = p2.margin - p1.margin;
    ordersGrowth = pct(p2.ord, p1.ord);
    aovGrowth = pct(p2.aov, p1.aov);
  }

  const sparkBase = monthly.length > 0 ? monthly : computeMonthlySeries(records);

  return {
    totalRevenue,
    totalUnits,
    totalProfit,
    profitMargin,
    totalOrders,
    averageOrderValue,
    growth: {
      revenue: revGrowth,
      units: unitsGrowth,
      profit: profitGrowth,
      margin: marginGrowth,
      orders: ordersGrowth,
      aov: aovGrowth,
    },
    sparklines: {
      revenue: sparkBase.map((m) => m.sales),
      units: sparkBase.map((m) => m.quantity),
      profit: sparkBase.map((m) => m.profit),
      margin: sparkBase.map((m) => m.margin),
      orders: sparkBase.map((m) => m.orders),
      aov: sparkBase.map((m) => (m.orders > 0 ? m.sales / m.orders : 0)),
    },
  };
}

export interface MonthlyPoint {
  month: string;
  shortMonth: string;
  monthIndex: number;
  sales: number;
  profit: number;
  quantity: number;
  orders: number;
  margin: number;
  growthPct: number;
  priorSales: number;
}

export function computeMonthlySeries(records: SalesRecord[]): MonthlyPoint[] {
  const buckets = MONTH_ORDER.map((m, idx) => ({
    month: m,
    shortMonth: m.slice(0, 3),
    monthIndex: idx,
    sales: 0,
    profit: 0,
    quantity: 0,
    orderIds: new Set<string>(),
  }));

  for (const r of records) {
    const mIdx = parseInt(r.orderDate.slice(5, 7), 10) - 1;
    if (mIdx >= 0 && mIdx < 12) {
      buckets[mIdx].sales += r.sales;
      buckets[mIdx].profit += r.profit;
      buckets[mIdx].quantity += r.quantity;
      buckets[mIdx].orderIds.add(r.orderId);
    }
  }

  return buckets.map((b, i) => {
    const prevSales = i > 0 ? buckets[i - 1].sales : 0;
    const growthPct =
      i > 0 && prevSales > 0 ? ((b.sales - prevSales) / prevSales) * 100 : 0;
    const margin = b.sales > 0 ? (b.profit / b.sales) * 100 : 0;
    return {
      month: b.month,
      shortMonth: b.shortMonth,
      monthIndex: b.monthIndex,
      sales: Math.round(b.sales * 100) / 100,
      profit: Math.round(b.profit * 100) / 100,
      quantity: b.quantity,
      orders: b.orderIds.size,
      margin: Math.round(margin * 10) / 10,
      growthPct: Math.round(growthPct * 10) / 10,
      priorSales: Math.round(prevSales * 100) / 100,
    };
  });
}

export interface ProductMetric {
  productName: string;
  category: string;
  sales: number;
  profit: number;
  quantity: number;
  orders: number;
  margin: number;
  h1Sales: number;
  h2Sales: number;
  trendPct: number;
}

export function computeProductMetrics(records: SalesRecord[]): ProductMetric[] {
  const map = new Map<
    string,
    {
      category: string;
      sales: number;
      profit: number;
      quantity: number;
      orderIds: Set<string>;
      h1Sales: number;
      h2Sales: number;
    }
  >();

  for (const r of records) {
    const existing = map.get(r.productName) || {
      category: r.category,
      sales: 0,
      profit: 0,
      quantity: 0,
      orderIds: new Set<string>(),
      h1Sales: 0,
      h2Sales: 0,
    };
    existing.sales += r.sales;
    existing.profit += r.profit;
    existing.quantity += r.quantity;
    existing.orderIds.add(r.orderId);
    const mIdx = parseInt(r.orderDate.slice(5, 7), 10);
    if (mIdx <= 6) existing.h1Sales += r.sales;
    else existing.h2Sales += r.sales;
    map.set(r.productName, existing);
  }

  return Array.from(map.entries())
    .map(([productName, v]) => {
      const trendPct =
        v.h1Sales > 0 ? ((v.h2Sales - v.h1Sales) / v.h1Sales) * 100 : 0;
      return {
        productName,
        category: v.category,
        sales: Math.round(v.sales * 100) / 100,
        profit: Math.round(v.profit * 100) / 100,
        quantity: v.quantity,
        orders: v.orderIds.size,
        margin: v.sales > 0 ? (v.profit / v.sales) * 100 : 0,
        h1Sales: v.h1Sales,
        h2Sales: v.h2Sales,
        trendPct,
      };
    })
    .sort((a, b) => b.sales - a.sales);
}

export interface GroupMetric {
  name: string;
  sales: number;
  profit: number;
  quantity: number;
  orders: number;
  share: number;
  margin: number;
}

export function computeGroupedMetrics(
  records: SalesRecord[],
  key: keyof Pick<
    SalesRecord,
    'category' | 'region' | 'state' | 'country' | 'paymentMethod' | 'salesChannel' | 'customerSegment'
  >
): GroupMetric[] {
  const totalSales = records.reduce((s, r) => s + r.sales, 0);
  const map = new Map<
    string,
    { sales: number; profit: number; quantity: number; orderIds: Set<string> }
  >();

  for (const r of records) {
    const k = String(r[key] || 'Other');
    const existing = map.get(k) || {
      sales: 0,
      profit: 0,
      quantity: 0,
      orderIds: new Set<string>(),
    };
    existing.sales += r.sales;
    existing.profit += r.profit;
    existing.quantity += r.quantity;
    existing.orderIds.add(r.orderId);
    map.set(k, existing);
  }

  return Array.from(map.entries())
    .map(([name, v]) => ({
      name,
      sales: Math.round(v.sales * 100) / 100,
      profit: Math.round(v.profit * 100) / 100,
      quantity: v.quantity,
      orders: v.orderIds.size,
      share: totalSales > 0 ? (v.sales / totalSales) * 100 : 0,
      margin: v.sales > 0 ? (v.profit / v.sales) * 100 : 0,
    }))
    .sort((a, b) => b.sales - a.sales);
}

export interface CustomerAnalytics {
  totalCustomers: number;
  returningCustomers: number;
  newCustomers: number;
  retentionRate: number;
  clv: number;
  avgOrdersPerCustomer: number;
  topCustomers: Array<{
    customerName: string;
    segment: string;
    region: string;
    orders: number;
    quantity: number;
    sales: number;
    profit: number;
    lastOrderDate: string;
  }>;
  monthlyNewVsReturning: Array<{
    month: string;
    newCustomers: number;
    returningCustomers: number;
  }>;
  dayOfWeekPattern: Array<{
    day: string;
    orders: number;
    sales: number;
    isWeekend: boolean;
  }>;
}

export function computeCustomerAnalytics(records: SalesRecord[]): CustomerAnalytics {
  const sorted = [...records].sort((a, b) => a.orderDate.localeCompare(b.orderDate));
  const custMap = new Map<
    string,
    {
      segment: string;
      region: string;
      orderIds: Set<string>;
      quantity: number;
      sales: number;
      profit: number;
      firstMonth: number;
      lastOrderDate: string;
    }
  >();

  for (const r of sorted) {
    const mIdx = parseInt(r.orderDate.slice(5, 7), 10) - 1;
    const ex = custMap.get(r.customerName) || {
      segment: r.customerSegment,
      region: r.region,
      orderIds: new Set<string>(),
      quantity: 0,
      sales: 0,
      profit: 0,
      firstMonth: mIdx,
      lastOrderDate: r.orderDate,
    };
    ex.orderIds.add(r.orderId);
    ex.quantity += r.quantity;
    ex.sales += r.sales;
    ex.profit += r.profit;
    if (r.orderDate > ex.lastOrderDate) ex.lastOrderDate = r.orderDate;
    custMap.set(r.customerName, ex);
  }

  const totalCustomers = custMap.size;
  let returningCustomers = 0;
  let totalSales = 0;
  let totalOrders = 0;

  custMap.forEach((v) => {
    if (v.orderIds.size > 1) returningCustomers++;
    totalSales += v.sales;
    totalOrders += v.orderIds.size;
  });

  const newCustomers = totalCustomers - returningCustomers;
  const retentionRate = totalCustomers > 0 ? (returningCustomers / totalCustomers) * 100 : 0;
  const clv = totalCustomers > 0 ? totalSales / totalCustomers : 0;
  const avgOrdersPerCustomer = totalCustomers > 0 ? totalOrders / totalCustomers : 0;

  const topCustomers = Array.from(custMap.entries())
    .map(([customerName, v]) => ({
      customerName,
      segment: v.segment,
      region: v.region,
      orders: v.orderIds.size,
      quantity: v.quantity,
      sales: Math.round(v.sales * 100) / 100,
      profit: Math.round(v.profit * 100) / 100,
      lastOrderDate: v.lastOrderDate,
    }))
    .sort((a, b) => b.sales - a.sales);

  // Monthly new vs returning
  const seenSoFar = new Set<string>();
  const monthlySets = MONTH_ORDER.map((m) => ({
    month: m.slice(0, 3),
    newSet: new Set<string>(),
    retSet: new Set<string>(),
  }));

  for (const r of sorted) {
    const mIdx = parseInt(r.orderDate.slice(5, 7), 10) - 1;
    if (mIdx < 0 || mIdx >= 12) continue;
    if (!seenSoFar.has(r.customerName)) {
      seenSoFar.add(r.customerName);
      monthlySets[mIdx].newSet.add(r.customerName);
    } else {
      monthlySets[mIdx].retSet.add(r.customerName);
    }
  }

  const monthlyNewVsReturning = monthlySets.map((m) => ({
    month: m.month,
    newCustomers: m.newSet.size,
    returningCustomers: m.retSet.size,
  }));

  // Day of week pattern
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dowBuckets = days.map((d, idx) => ({
    day: d,
    orders: 0,
    sales: 0,
    isWeekend: idx === 0 || idx === 6,
  }));

  for (const r of records) {
    const d = new Date(r.orderDate + 'T12:00:00');
    if (!isNaN(d.getTime())) {
      const dow = d.getDay();
      dowBuckets[dow].orders += 1;
      dowBuckets[dow].sales += r.sales;
    }
  }

  return {
    totalCustomers,
    returningCustomers,
    newCustomers,
    retentionRate,
    clv,
    avgOrdersPerCustomer,
    topCustomers,
    monthlyNewVsReturning,
    dayOfWeekPattern: dowBuckets.map((d) => ({
      ...d,
      sales: Math.round(d.sales * 100) / 100,
    })),
  };
}

export function generateDataInsights(
  records: SalesRecord[],
  currency: CurrencyCode
): DataInsight[] {
  if (records.length === 0) return [];

  const insights: DataInsight[] = [];
  const monthly = computeMonthlySeries(records).filter((m) => m.orders > 0);
  const categories = computeGroupedMetrics(records, 'category');
  const regions = computeGroupedMetrics(records, 'region');
  const products = computeProductMetrics(records);
  const channels = computeGroupedMetrics(records, 'salesChannel');

  // 1. Latest Month-over-Month Revenue Velocity
  if (monthly.length >= 2) {
    const latest = monthly[monthly.length - 1];
    const prev = monthly[monthly.length - 2];
    const delta = prev.sales > 0 ? ((latest.sales - prev.sales) / prev.sales) * 100 : 0;
    const absDelta = Math.abs(delta).toFixed(1);
    const direction = delta >= 0 ? 'increased' : 'decreased';
    insights.push({
      id: 'mom-velocity',
      type: delta >= 0 ? 'positive' : 'warning',
      category: 'Revenue Momentum',
      title: `${latest.month} revenue ${direction} by ${absDelta}% vs ${prev.month}`,
      description: `${latest.month} closed at ${formatCurrency(latest.sales, currency)} across ${latest.orders} orders compared to ${formatCurrency(prev.sales, currency)} in ${prev.month}.`,
      metric: `${delta >= 0 ? '+' : ''}${delta.toFixed(1)}% MoM`,
      recommendation:
        delta >= 0
          ? `Replicate ${latest.month} promotional pacing and inventory allocation into the upcoming quarter.`
          : `Audit conversion drop-off between ${prev.month} and ${latest.month} across top-volume SKUs.`,
    });
  }

  // 2. Top Category Leadership
  if (categories.length > 0) {
    const topCat = categories[0];
    insights.push({
      id: 'top-category',
      type: 'positive',
      category: 'Category Mix',
      title: `Top-performing category is ${topCat.name}`,
      description: `${topCat.name} generated ${formatCurrency(topCat.sales, currency)} (${topCat.share.toFixed(1)}% of total revenue) with a ${topCat.margin.toFixed(1)}% profit margin across ${topCat.quantity} units.`,
      metric: `${topCat.share.toFixed(1)}% Share`,
      recommendation: `Bundle high-margin ${topCat.name} accessories with secondary categories to lift average basket value.`,
    });
  }

  // 3. Regional Revenue Leader
  if (regions.length > 0) {
    const topReg = regions[0];
    const runnerUp = regions[1];
    insights.push({
      id: 'top-region',
      type: 'opportunity',
      category: 'Regional Performance',
      title: `The ${topReg.name} region leads revenue generation`,
      description: `${topReg.name} contributed ${formatCurrency(topReg.sales, currency)} (${topReg.share.toFixed(1)}% share)${runnerUp ? `, outpacing ${runnerUp.name} (${formatCurrency(runnerUp.sales, currency)})` : ''}.`,
      metric: formatCurrency(topReg.sales, currency, true),
      recommendation: `Expand direct sales coverage in under-penetrated states outside ${topReg.name} to diversify regional concentration.`,
    });
  }

  // 4. Declining or Lagging Product Alert
  if (products.length >= 2) {
    const declining = [...products]
      .filter((p) => p.h1Sales > 0)
      .sort((a, b) => a.trendPct - b.trendPct)[0];
    if (declining && declining.trendPct < 0) {
      insights.push({
        id: 'declining-product',
        type: 'warning',
        category: 'SKU Watchlist',
        title: `${declining.productName} experienced declining H2 sales`,
        description: `Second-half sales for ${declining.productName} fell ${Math.abs(declining.trendPct).toFixed(1)}% (${formatCurrency(declining.h2Sales, currency)} vs ${formatCurrency(declining.h1Sales, currency)} in H1).`,
        metric: `${declining.trendPct.toFixed(1)}% H2`,
        recommendation: `Run targeted clearance bundles or refresh pricing tiers for ${declining.productName} to recover velocity.`,
      });
    } else {
      const lowest = products[products.length - 1];
      insights.push({
        id: 'lowest-product',
        type: 'warning',
        category: 'SKU Watchlist',
        title: `${lowest.productName} has the lowest revenue contribution`,
        description: `${lowest.productName} generated ${formatCurrency(lowest.sales, currency)} across ${lowest.quantity} units (${lowest.margin.toFixed(1)}% margin).`,
        metric: formatCurrency(lowest.sales, currency),
        recommendation: `Position ${lowest.productName} as a checkout add-on to increase attach rate without added acquisition cost.`,
      });
    }
  }

  // 5. Weekend vs Weekday Pattern
  let weekendSales = 0;
  let weekendDaysCount = 0;
  let weekdaySales = 0;
  let weekdayDaysCount = 0;
  const weekendDates = new Set<string>();
  const weekdayDates = new Set<string>();

  for (const r of records) {
    const d = new Date(r.orderDate + 'T12:00:00');
    if (isNaN(d.getTime())) continue;
    const dow = d.getDay();
    if (dow === 0 || dow === 6) {
      weekendSales += r.sales;
      weekendDates.add(r.orderDate);
    } else {
      weekdaySales += r.sales;
      weekdayDates.add(r.orderDate);
    }
  }
  weekendDaysCount = Math.max(1, weekendDates.size);
  weekdayDaysCount = Math.max(1, weekdayDates.size);
  const avgWeekendDaily = weekendSales / weekendDaysCount;
  const avgWeekdayDaily = weekdaySales / weekdayDaysCount;

  if (weekendSales > 0 && weekdaySales > 0) {
    const weekendBetter = avgWeekendDaily >= avgWeekdayDaily;
    const diffPct = Math.abs(
      ((avgWeekendDaily - avgWeekdayDaily) / Math.max(1, avgWeekdayDaily)) * 100
    );
    insights.push({
      id: 'weekend-weekday',
      type: 'opportunity',
      category: 'Buying Cadence',
      title: weekendBetter
        ? `Weekend sales outperform weekday averages by ${diffPct.toFixed(1)}%`
        : `Weekday sales lead weekend averages by ${diffPct.toFixed(1)}%`,
      description: `Active weekend days average ${formatCurrency(avgWeekendDaily, currency)}/day vs ${formatCurrency(avgWeekdayDaily, currency)}/day on weekdays.`,
      metric: weekendBetter ? `+${diffPct.toFixed(0)}% Wknd` : `+${diffPct.toFixed(0)}% Wkdy`,
      recommendation: weekendBetter
        ? `Schedule flash campaigns and email drops on Friday afternoons to capture peak weekend buying intent.`
        : `Focus B2B account outreach and volume quotes on Tuesday–Thursday when commercial buyers are most active.`,
    });
  }

  // 6. Channel Margin Insight
  if (channels.length >= 2) {
    const bestMarginCh = [...channels].sort((a, b) => b.margin - a.margin)[0];
    insights.push({
      id: 'channel-margin',
      type: 'neutral',
      category: 'Channel Economics',
      title: `${bestMarginCh.name} delivers the highest profit margin`,
      description: `${bestMarginCh.name} achieves a ${bestMarginCh.margin.toFixed(1)}% net margin on ${formatCurrency(bestMarginCh.sales, currency)} revenue (${bestMarginCh.orders} orders).`,
      metric: `${bestMarginCh.margin.toFixed(1)}% Margin`,
      recommendation: `Shift high-demand Electronics orders toward ${bestMarginCh.name} to expand overall portfolio profitability.`,
    });
  }

  return insights;
}
