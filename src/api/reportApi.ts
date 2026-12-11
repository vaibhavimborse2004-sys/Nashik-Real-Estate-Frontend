import { downloadFile, request } from './client';

export interface TrendPoint { key: string; label: string; views: number; visitors: number }
export interface WebsiteReport {
  timezone: string;
  trackingStart: string | null;
  trackingStartDay: string;
  totals: { pageViews: number; uniqueVisitors: number };
  today: { views: number; visitors: number };
  thisWeek: { views: number; visitors: number; since: string };
  thisMonth: { views: number; visitors: number; since: string };
  topPages: { path: string; views: number }[];
  daily: TrendPoint[];
  weekly: TrendPoint[];
  monthly: TrendPoint[];
}

export interface BusinessReport {
  currency: 'INR';
  timezone: string;
  range: { from: string | null; to: string | null };
  properties: {
    total: number; house: number; apartment: number; pending: number; approved: number; rejected: number;
    available: number; sold: number; outsideScope: number; byLocality: { locality: string; count: number }[];
  };
  requirements: { total: number; status: Record<'pending' | 'accepted' | 'rejected' | 'deal_confirmed' | 'completed' | 'cancelled', number> };
  viewings: { total: number; upcoming: number; status: Record<'requested' | 'scheduled' | 'completed' | 'cancelled', number> };
  deals: {
    total: number;
    status: Record<'pending' | 'negotiation' | 'confirmed' | 'completed' | 'cancelled', number>;
    completedCount: number;
    completedValueInr: number;
    averageSalePriceInr: number;
    averageDaysToComplete: number;
    requirementToDealRate: number;
    monthly: { month: string; sales: number; valueInr: number }[];
  };
  owners: { ownerId: string; name: string; properties: number; received: number; accepted: number; rejected: number; completedSales: number; salesValueInr: number }[];
}

export type ExportType = 'website' | 'properties' | 'requirements' | 'viewings' | 'deals' | 'owners';
export interface DateRange { from?: string; to?: string }

export const reportApi = {
  website: (signal?: AbortSignal) => request<WebsiteReport>('/admin/reports/website', { signal }),
  business: (range: DateRange = {}, signal?: AbortSignal) => request<BusinessReport>('/admin/reports/business', { params: { ...range }, signal }),
  exportCsv: (type: ExportType, range: DateRange = {}) => downloadFile('/admin/reports/export', { type, ...range }, `nashik-portal-${type}.csv`),
};
