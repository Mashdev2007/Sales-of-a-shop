import { CustomerSegment, SalesRecord } from '../types/sales';

/**
 * Generates a deterministic, realistic retail & B2B sales dataset calibrated
 * to match the Power BI reference totals:
 * - Total Sales: ~$127.4K
 * - Total Quantity: 474 units
 * - Total Profit: $21.20K
 * - 12 Months: Jan–Dec matching the Power BI monthly bar distribution
 * - 4 Regions: South (~36.4%), North (~33.8%), West (~16.3%), East (~13.5%)
 * - 10 Core Products: Phone, Monitor, Table, Printer, Laptop, Bookshelf, Chair, Keyboard, Desk Lamp, Notebook
 */

const MONTH_NAMES = [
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

// Target monthly sales & order counts matching Power BI visual distribution
const MONTHLY_TARGETS: Array<{
  monthIdx: number; // 0-11
  targetSales: number;
  orders: number;
}> = [
  { monthIdx: 0, targetSales: 14800, orders: 22 }, // January: 14.8K
  { monthIdx: 1, targetSales: 14400, orders: 21 }, // February: 14.4K
  { monthIdx: 2, targetSales: 4300, orders: 8 },   // March: 4.3K
  { monthIdx: 3, targetSales: 9300, orders: 14 },  // April: 9.3K
  { monthIdx: 4, targetSales: 13800, orders: 20 }, // May: 13.8K
  { monthIdx: 5, targetSales: 7800, orders: 12 },  // June: 7.8K
  { monthIdx: 6, targetSales: 4100, orders: 7 },   // July: 4.1K
  { monthIdx: 7, targetSales: 11500, orders: 17 }, // August: 11.5K
  { monthIdx: 8, targetSales: 5500, orders: 10 },  // September: 5.5K
  { monthIdx: 9, targetSales: 12800, orders: 19 }, // October: 12.8K
  { monthIdx: 10, targetSales: 15400, orders: 24 }, // November: 15.4K
  { monthIdx: 11, targetSales: 13720, orders: 21 }, // December: 13.7K
];
// Sum of monthly targets = 127,420; total orders = 195

interface ProductBlueprint {
  name: string;
  category: string;
  unitPrice: number;
  marginRate: number;
  totalQty: number;
  targetSales: number;
}

// Sum of totalQty = 474; Sum of targetSales = 127,420
const PRODUCT_BLUEPRINTS: ProductBlueprint[] = [
  { name: 'Phone', category: 'Electronics', unitPrice: 790, marginRate: 0.195, totalQty: 30, targetSales: 23700 },
  { name: 'Monitor', category: 'Electronics', unitPrice: 445, marginRate: 0.175, totalQty: 48, targetSales: 21360 },
  { name: 'Table', category: 'Furniture', unitPrice: 530, marginRate: 0.145, totalQty: 36, targetSales: 19080 },
  { name: 'Printer', category: 'Electronics', unitPrice: 385, marginRate: 0.16, totalQty: 40, targetSales: 15400 },
  { name: 'Laptop', category: 'Electronics', unitPrice: 1225, marginRate: 0.185, totalQty: 12, targetSales: 14700 },
  { name: 'Bookshelf', category: 'Furniture', unitPrice: 320, marginRate: 0.135, totalQty: 40, targetSales: 12800 },
  { name: 'Chair', category: 'Furniture', unitPrice: 245, marginRate: 0.15, totalQty: 44, targetSales: 10780 },
  { name: 'Keyboard', category: 'Electronics', unitPrice: 92, marginRate: 0.21, totalQty: 54, targetSales: 4968 },
  { name: 'Desk Lamp', category: 'Furniture', unitPrice: 68, marginRate: 0.17, totalQty: 60, targetSales: 4080 },
  { name: 'Notebook', category: 'Office Supplies', unitPrice: 5.02, marginRate: 0.24, totalQty: 110, targetSales: 552 },
];

const REGION_STATES: Array<{
  region: string;
  weight: number;
  country: string;
  states: string[];
}> = [
  {
    region: 'South',
    weight: 0.3639,
    country: 'United States',
    states: ['Texas', 'Florida', 'Georgia', 'North Carolina', 'Tennessee'],
  },
  {
    region: 'North',
    weight: 0.3378,
    country: 'United States',
    states: ['New York', 'Illinois', 'Pennsylvania', 'Ohio', 'Michigan'],
  },
  {
    region: 'West',
    weight: 0.1632,
    country: 'United States',
    states: ['California', 'Washington', 'Colorado', 'Arizona', 'Oregon'],
  },
  {
    region: 'East',
    weight: 0.1351,
    country: 'United States',
    states: ['Massachusetts', 'Virginia', 'New Jersey', 'Maryland', 'Connecticut'],
  },
];

const CUSTOMERS: Array<{ name: string; segment: CustomerSegment }> = [
  { name: 'Apex Retail Group', segment: 'Enterprise' },
  { name: 'Northstar Logistics', segment: 'Enterprise' },
  { name: 'Meridian Health Systems', segment: 'Enterprise' },
  { name: 'Vanguard Workspace Co.', segment: 'Mid-Market' },
  { name: 'Crestview Solutions', segment: 'Mid-Market' },
  { name: 'BlueRidge Commercial', segment: 'Mid-Market' },
  { name: 'Solstice Design Studio', segment: 'SMB' },
  { name: 'Harborline Ventures', segment: 'Mid-Market' },
  { name: 'Oakwood Partners', segment: 'SMB' },
  { name: 'Elena Rostova', segment: 'Consumer' },
  { name: 'Marcus Vance', segment: 'Consumer' },
  { name: 'Priya Nair', segment: 'Consumer' },
  { name: 'Daniel Kim', segment: 'Consumer' },
  { name: 'Silverline Tech', segment: 'Enterprise' },
  { name: 'Cedar Creek Supply', segment: 'SMB' },
  { name: 'Redwood Dynamics', segment: 'Mid-Market' },
  { name: 'Clara Bennett', segment: 'Consumer' },
  { name: 'Summit Office Outfitters', segment: 'SMB' },
];

const CHANNELS = ['Online Store', 'Direct Sales', 'Retail Partner', 'Marketplace'];
const PAYMENT_METHODS = [
  'Credit Card',
  'Digital Wallet',
  'Bank Transfer',
  'Debit Card',
  'Net 30 Invoice',
];

function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildSampleDataset(): SalesRecord[] {
  const rand = createSeededRandom(20261127);
  const records: SalesRecord[] = [];

  // Build individual item allocations totaling 474 quantity across 195 orders
  // First create 195 order skeletons distributed across the 12 months
  const orderSkeletons: Array<{
    orderIdx: number;
    monthIdx: number;
    day: number;
    regionIdx: number;
    state: string;
    country: string;
    customer: { name: string; segment: CustomerSegment };
    channel: string;
    payment: string;
  }> = [];

  // Region quotas out of 195 orders matching 36.39%, 33.78%, 16.32%, 13.51%
  const regionPool: number[] = [];
  const regionCounts = [71, 66, 32, 26]; // sums to 195
  regionCounts.forEach((count, rIdx) => {
    for (let i = 0; i < count; i++) regionPool.push(rIdx);
  });
  // Deterministic shuffle
  for (let i = regionPool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [regionPool[i], regionPool[j]] = [regionPool[j], regionPool[i]];
  }

  let orderCounter = 0;
  for (const mTarget of MONTHLY_TARGETS) {
    const daysInMonth = new Date(2026, mTarget.monthIdx + 1, 0).getDate();
    for (let i = 0; i < mTarget.orders; i++) {
      // Bias slightly toward weekend days (Fri/Sat/Sun) for realistic retail pattern
      let day = ((i * 3 + Math.floor(rand() * 5)) % daysInMonth) + 1;
      const probeDate = new Date(2026, mTarget.monthIdx, day);
      if (i % 3 === 0 && probeDate.getDay() !== 0 && probeDate.getDay() !== 6) {
        // Shift to nearest Saturday within month
        const shift = (6 - probeDate.getDay() + 7) % 7;
        if (day + shift <= daysInMonth) day += shift;
      }

      const rIdx = regionPool[orderCounter % regionPool.length];
      const regObj = REGION_STATES[rIdx];
      const state = regObj.states[Math.floor(rand() * regObj.states.length)];
      const customer = CUSTOMERS[Math.floor(rand() * CUSTOMERS.length)];

      const channelRoll = rand();
      const channel =
        channelRoll < 0.42
          ? 'Online Store'
          : channelRoll < 0.68
            ? 'Direct Sales'
            : channelRoll < 0.86
              ? 'Retail Partner'
              : 'Marketplace';

      const payRoll = rand();
      const payment =
        payRoll < 0.38
          ? 'Credit Card'
          : payRoll < 0.62
            ? 'Digital Wallet'
            : payRoll < 0.78
              ? 'Bank Transfer'
              : payRoll < 0.90
                ? 'Debit Card'
                : 'Net 30 Invoice';

      orderSkeletons.push({
        orderIdx: orderCounter,
        monthIdx: mTarget.monthIdx,
        day,
        regionIdx: rIdx,
        state,
        country: regObj.country,
        customer,
        channel,
        payment,
      });
      orderCounter++;
    }
  }

  // Assign products & quantities to orders so totals stay calibrated
  // We assign 1 product line per order across 195 orders summing to 474 qty & ~$127,420 sales & ~$21,200 profit
  const productOrderAssignments: Array<{
    bp: ProductBlueprint;
    qty: number;
    monthPreference?: 'early' | 'late' | 'balanced';
  }> = [];

  // Distribute each product's totalQty into order lines totaling 195 lines
  const linesPerProduct = [20, 26, 22, 22, 10, 20, 22, 20, 18, 15]; // sums to 195
  PRODUCT_BLUEPRINTS.forEach((bp, idx) => {
    const numLines = linesPerProduct[idx];
    const baseQty = Math.floor(bp.totalQty / numLines);
    let remainder = bp.totalQty % numLines;

    for (let l = 0; l < numLines; l++) {
      const q = baseQty + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;
      productOrderAssignments.push({
        bp,
        qty: q,
        monthPreference:
          bp.name === 'Desk Lamp' || bp.name === 'Notebook'
            ? 'early'
            : bp.name === 'Phone' || bp.name === 'Laptop'
              ? 'late'
              : 'balanced',
      });
    }
  });

  // Sort skeletons by monthIdx, then allocate assignments matching month target budgets
  // Greedy balanced assignment to hit monthly targetSales accurately while preserving 474 qty & product sums
  const remainingAssignments = [...productOrderAssignments];
  // Sort high value lines first for accurate bin-packing into monthly targets
  remainingAssignments.sort((a, b) => b.qty * b.bp.unitPrice - a.qty * a.bp.unitPrice);

  const monthCurrentSales = new Array(12).fill(0);
  const monthOrderBuckets: Array<typeof orderSkeletons> = Array.from({ length: 12 }, () => []);
  orderSkeletons.forEach((sk) => monthOrderBuckets[sk.monthIdx].push(sk));

  // Pair each skeleton with an assignment
  const pairedRecords: Array<{
    sk: (typeof orderSkeletons)[number];
    bp: ProductBlueprint;
    qty: number;
  }> = [];

  // Interleave skeletons in round-robin by month Deficit ratio
  const flatSkeletons: typeof orderSkeletons = [];
  const bucketCopy = monthOrderBuckets.map((b) => [...b]);
  while (flatSkeletons.length < orderSkeletons.length) {
    // Pick month with largest remaining target ratio that still has open slots
    let bestMonth = -1;
    let bestScore = -Infinity;
    for (let m = 0; m < 12; m++) {
      if (bucketCopy[m].length === 0) continue;
      const ratio = MONTHLY_TARGETS[m].targetSales / bucketCopy[m].length;
      if (ratio > bestScore) {
        bestScore = ratio;
        bestMonth = m;
      }
    }
    if (bestMonth === -1) break;
    const sk = bucketCopy[bestMonth].shift()!;
    flatSkeletons.push(sk);
  }

  for (const sk of flatSkeletons) {
    const m = sk.monthIdx;
    const remainingSlots =
      orderSkeletons.filter((o) => o.monthIdx === m).length -
      pairedRecords.filter((p) => p.sk.monthIdx === m).length;
    const deficit = MONTHLY_TARGETS[m].targetSales - monthCurrentSales[m];
    const idealLineValue = deficit / Math.max(1, remainingSlots);

    // Pick assignment closest to idealLineValue (with slight preference for early/late)
    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < remainingAssignments.length; i++) {
      const cand = remainingAssignments[i];
      const val = cand.qty * cand.bp.unitPrice;
      let penalty = Math.abs(val - idealLineValue);
      if (cand.monthPreference === 'early' && m > 6) penalty += 1500;
      if (cand.monthPreference === 'late' && m < 5) penalty += 800;
      if (penalty < bestDiff) {
        bestDiff = penalty;
        bestIdx = i;
      }
    }

    const chosen = remainingAssignments.splice(bestIdx, 1)[0];
    monthCurrentSales[m] += chosen.qty * chosen.bp.unitPrice;
    pairedRecords.push({ sk, bp: chosen.bp, qty: chosen.qty });
  }

  // Exact scale adjustment on profit so total profit lands right at $21,200
  const rawTotalProfit = pairedRecords.reduce(
    (sum, p) => sum + p.qty * p.bp.unitPrice * p.bp.marginRate,
    0
  );
  const profitMultiplier = 21200 / rawTotalProfit;

  pairedRecords.forEach((item, idx) => {
    const { sk, bp, qty } = item;
    const dateObj = new Date(2026, sk.monthIdx, sk.day);
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');

    const rawSales = qty * bp.unitPrice;
    const sales = Math.round(rawSales * 100) / 100;
    const profit = Math.round(rawSales * bp.marginRate * profitMultiplier * 100) / 100;

    records.push({
      orderId: `ORD-${2026000 + idx + 1}`,
      orderDate: `${yyyy}-${mm}-${dd}`,
      productName: bp.name,
      category: bp.category,
      customerName: sk.customer.name,
      customerSegment: sk.customer.segment,
      country: sk.country,
      region: REGION_STATES[sk.regionIdx].region,
      state: sk.state,
      salesChannel: sk.channel,
      quantity: qty,
      sales,
      profit,
      paymentMethod: sk.payment,
    });
  });

  // Sort chronologically descending (newest first for tables, charts sort ascending)
  records.sort((a, b) => a.orderDate.localeCompare(b.orderDate));
  return records;
}

export const SAMPLE_SALES_DATA: SalesRecord[] = buildSampleDataset();
export { MONTH_NAMES, CHANNELS, PAYMENT_METHODS };
