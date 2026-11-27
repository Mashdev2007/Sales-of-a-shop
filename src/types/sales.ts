export type CustomerSegment = 'Enterprise' | 'Mid-Market' | 'SMB' | 'Consumer';

export interface SalesRecord {
  orderId: string;
  orderDate: string; // YYYY-MM-DD
  productName: string;
  category: string;
  customerName: string;
  customerSegment: CustomerSegment;
  country: string;
  region: string;
  state: string;
  salesChannel: string;
  quantity: number;
  sales: number;
  profit: number;
  paymentMethod: string;
}

export interface DashboardFilters {
  dateFrom: string;
  dateTo: string;
  year: string;
  month: string;
  region: string;
  state: string;
  category: string;
  productName: string;
  salesChannel: string;
  searchQuery: string;
}

export type NavPage =
  | 'dashboard'
  | 'analytics'
  | 'products'
  | 'customers'
  | 'regions'
  | 'reports'
  | 'settings';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';

export interface DataInsight {
  id: string;
  type: 'positive' | 'warning' | 'opportunity' | 'neutral';
  category: string;
  title: string;
  description: string;
  metric: string;
  recommendation: string;
}
