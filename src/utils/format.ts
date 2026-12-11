import type { PropertyType } from '@/types';

// This website lists only houses and apartments in Nashik. Older records may carry other types; they are never shown publicly.
export const propertyTypes: PropertyType[] = ['house', 'apartment'];

export const typeLabels: Record<string, string> = { house: 'House', apartment: 'Apartment' };
export const typeLabel = (t: string) => typeLabels[t] ?? t.charAt(0).toUpperCase() + t.slice(1);

export const typeIcons: Record<string, string> = { house: '🏠', apartment: '🏢' };

export const NASHIK = 'Nashik, Maharashtra, India';
/** "Panchavati, Nashik, Maharashtra, India" (or just the city line for older records without a locality). */
export const formatLocation = (p: { locality?: string }) => (p.locality ? `${p.locality}, ${NASHIK}` : NASHIK);

// All amounts are Indian Rupees with Indian digit grouping: ₹25,00,000 / ₹1,20,00,000. Values are never converted.
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatPrice = (price: number): string => inr.format(price);
/** Same formatter; kept as a separate name for deal/report amounts. */
export const formatMoney = (n: number): string => inr.format(n);

/** Price filter steps (INR) - labels are generated with the same formatter. */
export const priceSteps = [1_000_000, 2_500_000, 5_000_000, 7_500_000, 10_000_000, 20_000_000, 50_000_000];

export const timelineLabels: Record<string, string> = {
  within_1_month: 'Within 1 month',
  '1_3_months': '1–3 months',
  '3_6_months': '3–6 months',
  more_than_6_months: 'More than 6 months',
};

export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) =>
  new Date(iso).toLocaleDateString('en-US', opts);

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]!.toUpperCase())
    .join('');

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const homeForRole = (role: 'user' | 'agent' | 'admin') =>
  role === 'admin' ? '/admin' : role === 'agent' ? '/agent' : '/';

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** Value for <input type="datetime-local"> in the visitor's local time. */
export const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
