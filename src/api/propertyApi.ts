import { request } from './client';
import type { Paginated, Property, PropertyFormValues } from '@/types';

export interface PropertyQuery {
  page?: number;
  limit?: number;
  search?: string;
  locality?: string;
  type?: string;
  status?: string;
  minPrice?: string;
  maxPrice?: string;
  minBeds?: string;
  minBaths?: string;
  sort?: string;
}

export interface PropertyMeta {
  city: string;
  state: string;
  country: string;
  types: string[];
  localities: string[];
  total: number;
  typeCounts: Record<string, number>;
  localityCounts: Record<string, number>;
}

export const propertyApi = {
  list: (params: PropertyQuery, signal?: AbortSignal) => request<Paginated<Property>>('/properties', { params: { ...params }, signal }),
  meta: () => request<PropertyMeta>('/properties/meta'),
  get: (id: string, signal?: AbortSignal) => request<{ property: Property }>(`/properties/${id}`, { signal }),
  similar: (id: string) => request<{ items: Property[] }>(`/properties/${id}/similar`),
  create: (body: PropertyFormValues) => request<{ property: Property }>('/properties', { method: 'POST', body }),
  update: (id: string, body: Partial<PropertyFormValues>) => request<{ property: Property }>(`/properties/${id}`, { method: 'PUT', body }),
  remove: (id: string) => request<null>(`/properties/${id}`, { method: 'DELETE' }),
};
