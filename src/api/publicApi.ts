import { request } from './client';

export interface PublicAgent { id: string; name: string; license: string; rating: number; activeListings: number }

export const publicApi = {
  stats: () => request<{ properties: number; available: number; houses: number; apartments: number; sold: number }>('/public/stats'),
  agents: () => request<{ items: PublicAgent[] }>('/public/agents'),
};
